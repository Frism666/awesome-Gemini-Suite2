
import React, { useState } from 'react';
import type { Feature } from './types';
import ImageGeneration from './components/features/ImageGeneration';
import ImageEditing from './components/features/ImageEditing';
import ImageAnalysis from './components/features/ImageAnalysis';
import Chatbot from './components/features/Chatbot';
import GroundedSearch from './components/features/GroundedSearch';
import ComplexTask from './components/features/ComplexTask';
import QuickResponse from './components/features/QuickResponse';
import MetadataInfo from './components/features/MetadataInfo';

type FeatureConfig = {
  id: Feature;
  name: string;
  icon: string;
  component: React.ComponentType;
  color: string;
};

const features: FeatureConfig[] = [
  { id: 'imageGeneration', name: 'Generate Image', icon: 'image', component: ImageGeneration, color: 'purple' },
  { id: 'imageEditing', name: 'Edit Image', icon: 'edit', component: ImageEditing, color: 'cyan' },
  { id: 'imageAnalysis', name: 'Analyze Image', icon: 'visibility', component: ImageAnalysis, color: 'emerald' },
  { id: 'metadataInfo', name: 'Metadata Info', icon: 'info', component: MetadataInfo, color: 'teal' },
  { id: 'chatbot', name: 'Chatbot', icon: 'chat', component: Chatbot, color: 'rose' },
  { id: 'groundedSearch', name: 'Search', icon: 'travel_explore', component: GroundedSearch, color: 'blue' },
  { id: 'complexTask', name: 'Complex Task', icon: 'hub', component: ComplexTask, color: 'amber' },
  { id: 'quickResponse', name: 'Quick Response', icon: 'bolt', component: QuickResponse, color: 'lime' },
];

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>('imageGeneration');

  const renderFeature = () => {
    const feature = features.find(f => f.id === activeFeature);
    if (feature) {
      const FeatureComponent = feature.component;
      return <FeatureComponent />;
    }
    return null;
  };

  const NavButton: React.FC<{ feature: FeatureConfig }> = ({ feature }) => {
    const isActive = activeFeature === feature.id;
    const inactiveClasses = 'text-gray-400 hover:bg-gray-700 hover:text-white';
    
    // Tailwind's JIT compiler needs full class names, so we can't construct them dynamically.
    // This is a common workaround.
    const colorMap: { [key: string]: { active: string, border: string } } = {
        purple: { active: 'bg-purple-600 text-white', border: 'border-purple-500' },
        cyan: { active: 'bg-cyan-600 text-white', border: 'border-cyan-500' },
        emerald: { active: 'bg-emerald-600 text-white', border: 'border-emerald-500' },
        teal: { active: 'bg-teal-600 text-white', border: 'border-teal-500' },
        rose: { active: 'bg-rose-600 text-white', border: 'border-rose-500' },
        blue: { active: 'bg-blue-600 text-white', border: 'border-blue-500' },
        amber: { active: 'bg-amber-600 text-white', border: 'border-amber-500' },
        lime: { active: 'bg-lime-600 text-white', border: 'border-lime-500' },
    };

    return (
      <button
        onClick={() => setActiveFeature(feature.id)}
        className={`flex items-center w-full text-left p-3 rounded-lg transition-colors ${
          isActive ? colorMap[feature.color].active : 'hover:bg-gray-700/50'
        }`}
      >
        <span className="material-icons-outlined mr-4">{feature.icon}</span>
        <span className="font-medium">{feature.name}</span>
      </button>
    );
  };
  
  const currentFeature = features.find(f => f.id === activeFeature);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-900 text-gray-200">
      <nav className="w-full md:w-64 bg-gray-900/80 backdrop-blur-sm border-b md:border-b-0 md:border-r border-gray-800 p-4 shrink-0">
        <div className="flex items-center mb-8">
            <span className="material-icons-outlined text-3xl text-purple-400">auto_awesome</span>
            <h1 className="text-xl font-bold ml-2">Gemini Suite</h1>
        </div>
        <div className="space-y-2">
            {features.map(f => <NavButton key={f.id} feature={f} />)}
        </div>
      </nav>

      <main className="flex-grow overflow-y-auto">
        <div className={`h-full bg-gray-800/30 rounded-lg m-2 md:m-4 border border-gray-700/50 shadow-2xl`}>
            {renderFeature()}
        </div>
      </main>
    </div>
  );
};

export default App;
