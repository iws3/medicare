'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Upload, Camera, Search, Copy, Check, Loader2, Globe, ChevronDown, ChevronUp, AlertCircle, FileText, MessageSquare, Lightbulb, BookOpen } from 'lucide-react';
import { toast, Toaster } from 'sonner';

type Language = 'en' | 'fr';
type Tab = 'welcome' | 'chat' | 'analysis' | 'research';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

interface AnalysisResult {
  summary: string;
  key_findings: string[];
  recommendations: string[];
  next_steps: string[];
  disclaimer: string;
}

interface ResearchResult {
  title: string;
  url: string;
  content: string;
  score?: number;
}

const API_BASE = 'https://medical-ai-assistant-production-ready.onrender.com';

const translations = {
  en: {
    welcome: 'Welcome',
    chat: 'Chat',
    analysis: 'Analysis',
    research: 'Research',
    getStarted: 'Get Started',
    heroTitle: 'MediCare AI Assistant',
    heroSubtitle: 'Your intelligent medical companion powered by AI',
    feature1: 'Medical Chat - Ask health questions anytime',
    feature2: 'Record Analysis - Upload and analyze medical documents',
    feature3: 'Research - Access evidence-based medical information',
    disclaimer: '⚠️ For informational purposes only - Always consult healthcare professionals',
    sendMessage: 'Send message',
    typeMessage: 'Type your medical question...',
    suggestedQuestions: 'Suggested Questions:',
    uploadImage: 'Upload Medical Record',
    takePhoto: 'Take Photo',
    dragDrop: 'Drag and drop image here or click to browse',
    extractedText: 'Extracted Text',
    summary: 'Summary',
    keyFindings: 'Key Findings',
    recommendations: 'Recommendations',
    nextSteps: 'Next Steps',
    searchPlaceholder: 'Search medical topics...',
    searchButton: 'Search',
    suggestedTopics: 'Suggested Topics:',
    aiSummary: 'AI Summary',
    sources: 'Sources',
    copied: 'Copied!',
    analyzing: 'Analyzing...',
    searching: 'Searching...',
    loading: 'Loading...',
  },
  fr: {
    welcome: 'Accueil',
    chat: 'Discussion',
    analysis: 'Analyse',
    research: 'Recherche',
    getStarted: 'Commencer',
    heroTitle: 'Assistant MediCare AI',
    heroSubtitle: 'Votre compagnon médical intelligent alimenté par l\'IA',
    feature1: 'Chat Médical - Posez des questions de santé à tout moment',
    feature2: 'Analyse de Dossiers - Téléchargez et analysez des documents médicaux',
    feature3: 'Recherche - Accédez à des informations médicales fondées sur des preuves',
    disclaimer: '⚠️ À titre informatif uniquement - Consultez toujours des professionnels de la santé',
    sendMessage: 'Envoyer le message',
    typeMessage: 'Tapez votre question médicale...',
    suggestedQuestions: 'Questions Suggérées:',
    uploadImage: 'Télécharger un Dossier Médical',
    takePhoto: 'Prendre une Photo',
    dragDrop: 'Glissez-déposez l\'image ici ou cliquez pour parcourir',
    extractedText: 'Texte Extrait',
    summary: 'Résumé',
    keyFindings: 'Résultats Clés',
    recommendations: 'Recommandations',
    nextSteps: 'Prochaines Étapes',
    searchPlaceholder: 'Rechercher des sujets médicaux...',
    searchButton: 'Rechercher',
    suggestedTopics: 'Sujets Suggérés:',
    aiSummary: 'Résumé IA',
    sources: 'Sources',
    copied: 'Copié!',
    analyzing: 'Analyse en cours...',
    searching: 'Recherche en cours...',
    loading: 'Chargement...',
  },
};

export default function MediCareApp() {
  const [activeTab, setActiveTab] = useState<Tab>('welcome');
  const [language, setLanguage] = useState<Language>('en');
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ text: string; analysis: AnalysisResult } | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [researchResults, setResearchResults] = useState<{ query: string; results: ResearchResult[]; summary: string } | null>(null);
  const [researchLoading, setResearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = translations[language];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleChatSubmit = async (messageText?: string) => {
    const text = messageText || chatInput;
    if (!text.trim() || chatLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language }),
      });

      if (!response.ok) throw new Error('Chat failed');

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
    } catch (error) {
      toast.error('Failed to get response. Please try again.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setAnalysisLoading(true);
    setAnalysisResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('language', language);
      formData.append('extract_text_only', 'false');

      const response = await fetch(`${API_BASE}/api/analyze-image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Analysis failed');

      const data = await response.json();
      setAnalysisResult({
        text: data.extracted_text,
        analysis: data.analysis,
      });
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Failed to analyze image. Please try again.');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleResearchSearch = async (query?: string) => {
    const searchText = query || searchQuery;
    if (!searchText.trim() || researchLoading) return;

    setResearchLoading(true);
    setResearchResults(null);

    try {
      const response = await fetch(`${API_BASE}/api/research`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchText, max_results: 5, language }),
      });

      if (!response.ok) throw new Error('Research failed');

      const data = await response.json();
      setResearchResults(data);
      toast.success('Research complete!');
    } catch (error) {
      toast.error('Failed to search. Please try again.');
    } finally {
      setResearchLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates(prev => ({ ...prev, [key]: true }));
      toast.success(t.copied);
      setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: false })), 2000);
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  const suggestedQuestions = language === 'en'
    ? ['Symptoms of malaria?', 'What causes headaches?', 'Diabetes management tips']
    : ['Symptômes du paludisme?', 'Qu\'est-ce qui cause les maux de tête?', 'Conseils de gestion du diabète'];

  const suggestedTopics = language === 'en'
    ? ['Diabetes guidelines', 'Hypertension treatment', 'Malaria prevention']
    : ['Directives sur le diabète', 'Traitement de l\'hypertension', 'Prévention du paludisme'];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Toaster position="top-center" richColors />
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-blue-800">MediCare AI</h1>
                <p className="text-xs text-slate-600">Medical Assistant</p>
              </div>
            </div>
            
            {/* Tabs */}
            <nav className="hidden md:flex gap-1">
              {(['welcome', 'chat', 'analysis', 'research'] as Tab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all relative ${
                    activeTab === tab
                      ? 'text-blue-600'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {t[tab]}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              ))}
            </nav>
          </div>
          
          {/* Mobile Tabs */}
          <div className="md:hidden flex gap-1 mt-3 overflow-x-auto">
            {(['welcome', 'chat', 'analysis', 'research'] as Tab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600'
                }`}
              >
                {t[tab]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        {/* Disclaimer Banner */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-orange-800">{t.disclaimer}</p>
        </div>

        {/* Welcome Tab */}
        {activeTab === 'welcome' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-2xl p-8 md:p-12 text-white shadow-lg">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t.heroTitle}</h2>
              <p className="text-blue-100 text-lg mb-8">{t.heroSubtitle}</p>
              <button
                onClick={() => setActiveTab('chat')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg hover:shadow-xl"
              >
                {t.getStarted} →
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: MessageSquare, text: t.feature1, color: 'blue' },
                { icon: FileText, text: t.feature2, color: 'orange' },
                { icon: BookOpen, text: t.feature3, color: 'blue' },
              ].map((feature, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                  <feature.icon className={`w-10 h-10 text-${feature.color}-600 mb-4`} />
                  <p className="text-slate-700">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 h-[500px] flex flex-col">
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p>{t.typeMessage}</p>
                    </div>
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-orange-500 text-white'
                        : 'bg-blue-600 text-white'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-blue-600 text-white rounded-2xl px-4 py-3">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Suggested Questions */}
              {messages.length === 0 && (
                <div className="px-4 pb-2">
                  <p className="text-xs text-slate-500 mb-2">{t.suggestedQuestions}</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleChatSubmit(q)}
                        className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors border border-blue-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-4 border-t border-slate-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                    placeholder={t.typeMessage}
                    className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    disabled={chatLoading}
                  />
                  <button
                    onClick={() => handleChatSubmit()}
                    disabled={chatLoading || !chatInput.trim()}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Tab */}
        {activeTab === 'analysis' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            {!analysisResult && !analysisLoading && (
              <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-blue-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
                >
                  <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <p className="text-slate-700 mb-2">{t.dragDrop}</p>
                  <p className="text-sm text-slate-500">JPEG, PNG, PDF supported</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Upload className="w-5 h-5" />
                    {t.uploadImage}
                  </button>
                  <button
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    {t.takePhoto}
                  </button>
                </div>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            )}

            {analysisLoading && (
              <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                  <p className="text-slate-700">{t.analyzing}</p>
                </div>
              </div>
            )}

            {analysisResult && (
              <div className="space-y-4">
                <button
                  onClick={() => setAnalysisResult(null)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  ← Analyze Another
                </button>

                {/* Extracted Text */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-blue-600" />
                      {t.extractedText}
                    </h3>
                    <button
                      onClick={() => copyToClipboard(analysisResult.text, 'text')}
                      className="text-slate-600 hover:text-blue-600"
                    >
                      {copiedStates.text ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-slate-700 text-sm whitespace-pre-wrap bg-slate-50 p-4 rounded-lg">
                    {analysisResult.text}
                  </p>
                </div>

                {/* Summary */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    {t.summary}
                  </h3>
                  <p className="text-slate-800 leading-relaxed">{analysisResult.analysis.summary}</p>
                </div>

                {/* Key Findings */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                  <button
                    onClick={() => toggleSection('findings')}
                    className="w-full p-6 flex items-center justify-between text-left"
                  >
                    <h3 className="text-lg font-semibold text-slate-800">{t.keyFindings}</h3>
                    {expandedSections.findings ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                  {expandedSections.findings && (
                    <div className="px-6 pb-6 space-y-2">
                      {analysisResult.analysis.key_findings.map((finding, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-slate-700">{finding}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                  <button
                    onClick={() => toggleSection('recommendations')}
                    className="w-full p-6 flex items-center justify-between text-left"
                  >
                    <h3 className="text-lg font-semibold text-slate-800">{t.recommendations}</h3>
                    {expandedSections.recommendations ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                  {expandedSections.recommendations && (
                    <div className="px-6 pb-6 space-y-2">
                      {analysisResult.analysis.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-slate-700">{rec}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Next Steps */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                  <button
                    onClick={() => toggleSection('nextSteps')}
                    className="w-full p-6 flex items-center justify-between text-left"
                  >
                    <h3 className="text-lg font-semibold text-slate-800">{t.nextSteps}</h3>
                    {expandedSections.nextSteps ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                  {expandedSections.nextSteps && (
                    <div className="px-6 pb-6 space-y-2">
                      {analysisResult.analysis.next_steps.map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm flex-shrink-0">
                            {i + 1}
                          </div>
                          <p className="text-slate-700">{step}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Research Tab */}
        {activeTab === 'research' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleResearchSearch()}
                  placeholder={t.searchPlaceholder}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  disabled={researchLoading}
                />
                <button
                  onClick={() => handleResearchSearch()}
                  disabled={researchLoading || !searchQuery.trim()}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  {t.searchButton}
                </button>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">{t.suggestedTopics}</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTopics.map((topic, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setSearchQuery(topic);
                        handleResearchSearch(topic);
                      }}
                      className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors border border-blue-200"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {researchLoading && (
              <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                  <p className="text-slate-700">{t.searching}</p>
                </div>
              </div>
            )}

            {researchResults && (
              <div className="space-y-4">
                {/* AI Summary */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-blue-800 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      {t.aiSummary}
                    </h3>
                    <button
                      onClick={() => copyToClipboard(researchResults.summary, 'summary')}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      {copiedStates.summary ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-slate-800 leading-relaxed">{researchResults.summary}</p>
                </div>

                {/* Sources */}
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    {t.sources}
                  </h3>
                  <div className="space-y-3">
                    {researchResults.results.map((result, i) => (
                      <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <a
                            href={result.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 font-semibold flex-1"
                          >
                            {result.title}
                          </a>
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full whitespace-nowrap">
                            {result.url.includes('pubmed') ? 'PubMed' : 
                             result.url.includes('who.int') ? 'WHO' :
                             result.url.includes('cdc.gov') ? 'CDC' :
                             result.url.includes('nih.gov') ? 'NIH' : 'Source'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 mb-2">{result.content}</p>
                        <a
                          href={result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline"
                        >
                          {result.url}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Language Toggle Button */}
      <button
        onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-all hover:scale-110 flex items-center justify-center text-2xl z-50"
        title={language === 'en' ? 'Switch to French' : 'Switch to English'}
      >
        {language === 'en' ? '🇫🇷' : '🇬🇧'}
      </button>
    </div>
  );
}