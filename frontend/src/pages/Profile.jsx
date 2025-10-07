import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Card from '../components/common/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { UserCircleIcon } from '@heroicons/react/24/outline';
import api from '../api/api';

const initialProfileState = {
  sex: 'male',
  ageCategory: 'adult', // options: child, teen, adult, senior
  medicalIssues: '',
  location: '', // for Maps integration
};

const Profile = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(initialProfileState);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  // 1. Fetch Profile Data (Placeholder for real backend call)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // This endpoint will be JWT-protected in the backend
        const response = await api.get('/auth/profile');
        setProfile(response.data.profile || initialProfileState);
      } catch (error) {
        console.error('Error fetching profile:', error);
        // If profile doesn't exist yet, use initial state
        setProfile(initialProfileState);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setProfile(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus('Saving...');
    try {
      // 2. Save Profile Data (POST/PUT request)
      await api.post('/auth/profile', { profile });
      setStatus('Profile saved successfully! Redirecting...');
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      console.error('Error saving profile:', error);
      setStatus('Failed to save profile. Please try again.');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading profile...</div>;
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 flex items-center space-x-2 text-gray-800">
        <UserCircleIcon className="h-7 w-7 text-brand-cyan" />
        {t('profile')}
      </h1>
      <Card>
        <div className="mb-4">
          <p className="text-lg font-semibold">Firebase User ID:</p>
          <p className="text-gray-600 break-all">{user.uid}</p>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          
          {/* Sex */}
          <div>
            <label htmlFor="sex" className="text-sm font-medium text-gray-700 block mb-1">Sex</label>
            <select
              id="sex"
              value={profile.sex}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="transgender">Transgender</option>
              <option value="other">Prefer not to say/Other</option>
            </select>
          </div>

          {/* Age Category */}
          <div>
            <label htmlFor="ageCategory" className="text-sm font-medium text-gray-700 block mb-1">Age Category</label>
            <select
              id="ageCategory"
              value={profile.ageCategory}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan"
            >
              <option value="child">Child (0-12)</option>
              <option value="teen">Teen (13-19)</option>
              <option value="adult">Adult (20-59)</option>
              <option value="senior">Senior (60+)</option>
            </select>
          </div>

          {/* Medical Issues (Textarea) */}
          <div>
            <label htmlFor="medicalIssues" className="text-sm font-medium text-gray-700 block mb-1">Existing Medical Issues (Comma Separated)</label>
            <textarea
              id="medicalIssues"
              value={profile.medicalIssues}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Diabetes, Hypertension, Asthma"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-cyan focus:border-brand-cyan"
            />
          </div>

          {/* Location */}
          <Input
            id="location"
            label="Current Location / City"
            value={profile.location}
            onChange={handleChange}
            placeholder="e.g., Mumbai, India"
          />

          {status && <p className={`text-sm ${status.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>{status}</p>}

          <Button type="submit" className="w-full mt-4">
            Save Profile
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default Profile;