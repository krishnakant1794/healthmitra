import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardDocumentListIcon, ShareIcon, TrashIcon, ArrowDownTrayIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import Card from '../components/common/Card';
import Button from '../components/ui/Button';
import { fetchHealthHistory, deleteRecord } from '../api/records';
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import api from '../api/api';

const HealthHistory = () => {
  const { t } = useTranslation();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    const { success, records: fetchedRecords } = await fetchHealthHistory();
    if (success) {
      setRecords(fetchedRecords);
    } else {
      setMessage('Failed to load history.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      const { success, message: msg } = await deleteRecord(id);
      if (success) {
        setMessage(msg);
        loadRecords(); // Reload list
      } else {
        setMessage(msg || 'Deletion failed.');
      }
    }
  };

  const handleShare = async (id) => {
    setMessage('Generating signed link...');
    try {
      // Backend generates a JWT or a short-lived signed URL for the record
      const response = await api.post(`/records/share/${id}`); 
      const shareUrl = response.data.shareUrl;
      await navigator.clipboard.writeText(shareUrl);
      setMessage('Share link copied to clipboard! (Expires in 24 hours)');
    } catch (error) {
      console.error(error);
      setMessage('Failed to generate share link.');
    }
  };

  const handleExport = (record) => {
    // Basic client-side export to JSON for demo
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(record, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `health_record_${record.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    setMessage('Record exported as JSON.');
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading health history...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold mb-6 flex items-center space-x-2 text-gray-800">
        <ClipboardDocumentListIcon className="h-7 w-7 text-brand-cyan" />
        {t('health_history')}
      </h1>
      
      {message && (
        <div className="p-3 bg-brand-cyan/20 text-gray-800 rounded-lg text-sm">
          {message}
        </div>
      )}

      {records.length === 0 ? (
        <Card className="text-center p-10">
          <p className="text-lg text-gray-500">No health records found yet.</p>
          <p className="text-sm text-gray-400 mt-2">Start using the AI analyzers to save your first record.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <Card key={record.id} className="p-4">
              <Disclosure>
                {({ open }) => (
                  <>
                    <div className="flex justify-between items-center cursor-pointer" onClick={() => {}}>
                      <div className="flex flex-col">
                        <h2 className="text-xl font-semibold text-gray-800">{record.type}</h2>
                        <p className="text-sm text-gray-500">{new Date(record.date).toLocaleDateString()} - {record.summary}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <DisclosureButton as={Button} variant="secondary" className="p-2 h-8 w-8 !rounded-full text-sm">
                           <ChevronDownIcon className={`${open ? 'rotate-180 transform' : ''} h-5 w-5`} />
                        </DisclosureButton>
                        <Button onClick={() => handleShare(record.id)} variant="secondary" className="p-2 h-8 w-8 !rounded-full" aria-label="Share">
                          <ShareIcon className="h-5 w-5" />
                        </Button>
                        <Button onClick={() => handleExport(record)} variant="secondary" className="p-2 h-8 w-8 !rounded-full" aria-label="Export">
                          <ArrowDownTrayIcon className="h-5 w-5" />
                        </Button>
                        <Button onClick={() => handleDelete(record.id)} variant="danger" className="p-2 h-8 w-8 !rounded-full" aria-label="Delete">
                          <TrashIcon className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>

                    <DisclosurePanel className="pt-4 mt-4 border-t text-sm text-gray-700">
                      <pre className="whitespace-pre-wrap font-mono text-xs bg-gray-50 p-3 rounded-lg overflow-x-auto">
                        <strong>Full Details (Mock/Encrypted Data):</strong>
                        <br />
                        {record.detail || JSON.stringify(record, null, 2)}
                      </pre>
                    </DisclosurePanel>
                  </>
                )}
              </Disclosure>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default HealthHistory;