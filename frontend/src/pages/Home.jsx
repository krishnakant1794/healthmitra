import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import Card from '../components/common/Card';
import { 
  ChatBubbleBottomCenterTextIcon, 
  CameraIcon, 
  DeviceTabletIcon, 
  ClipboardDocumentListIcon, 
  ArrowRightIcon 
} from '@heroicons/react/24/outline';

// Feature box data
const features = [
  { 
    titleKey: 'symptom_analyzer', 
    description: 'Analyze symptoms using AI and receive initial health suggestions.', 
    icon: ChatBubbleBottomCenterTextIcon, 
    path: '/virtual-assistant' // Assistant also handles symptom analysis
  },
  { 
    titleKey: 'image_diagnosis', 
    description: 'Upload images (skin issues, lab reports) for computer vision analysis.', 
    icon: CameraIcon, 
    path: '/image-diagnosis'
  },
  { 
    titleKey: 'wearable_integration', 
    description: 'Simulate or integrate live health data from Fitbit/Google Fit.', 
    icon: DeviceTabletIcon, 
    path: '/wearable'
  },
  { 
    titleKey: 'health_history', 
    description: 'View, manage, and share your past AI analyses and reports.', 
    icon: ClipboardDocumentListIcon, 
    path: '/history' 
  },
];

const FeatureBox = ({ titleKey, description, icon: Icon, path, isProtected }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  
  const isAccessible = !isProtected || user;
  const targetPath = isAccessible ? path : '/login';

  return (
    <Link to={targetPath} aria-label={t(titleKey)}>
      <Card 
        className={`p-6 text-center h-full flex flex-col justify-between transform transition duration-300 ${
          isAccessible 
            ? 'hover:scale-[1.02] hover:bg-brand-cyan/20 cursor-pointer' 
            : 'opacity-60 cursor-not-allowed'
        }`}
      >
        <div className="flex flex-col items-center">
          <Icon className="h-12 w-12 text-brand-cyan mb-4" aria-hidden="true" />
          <h3 className="text-xl font-bold mb-2 text-gray-800">{t(titleKey)}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        <div className="mt-4 flex items-center justify-center text-brand-cyan font-semibold">
          {isAccessible ? t('start_analysis') : 'Login Required'}
          <ArrowRightIcon className="ml-1 h-4 w-4" />
        </div>
      </Card>
    </Link>
  );
};

const Home = () => {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <header className="text-center py-10 bg-brand-cyan/10 rounded-xl shadow-inner">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3">
          {t('app_name')}
        </h1>
        <p className="text-xl text-gray-600">
          {t('slogan')}
        </p>
        <div className="mt-4 text-lg font-semibold text-gray-700">
          {user 
            ? t('welcome_user', { name: user.displayName || user.email || 'User' })
            : t('welcome_guest')
          }
        </div>
      </header>
      
      {/* Feature Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => (
          <FeatureBox 
            key={index} 
            {...feature} 
            isProtected={feature.path === '/history'}
          />
        ))}
      </section>

      {/* Quick Links / Disclaimer */}
      <section className="text-center text-sm text-gray-500 pt-4 border-t">
        <p>Disclaimer: HealthMitra provides AI-driven suggestions and is not a substitute for professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.</p>
      </section>
    </div>
  );
};

export default Home;