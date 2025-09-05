import { useState, useEffect } from 'react';
import { Calculator, CheckCircle, Globe, Palette, Users, ShoppingCart, FileText, Calendar, Share2, Smartphone, Chrome, Facebook, Apple } from 'lucide-react';

interface Option {
  id: number;
  category: string;
  name: string;
  price: number;
}

interface QuoteBreakdown {
  id: number;
  name: string;
  category: string;
  price: number;
}

export default function Home() {
  const [options, setOptions] = useState<Option[]>([]);
  const [selectedWebsiteType, setSelectedWebsiteType] = useState<number | null>(null);
  const [selectedDesign, setSelectedDesign] = useState<number | null>(null);
  const [selectedFeatures, setSelectedFeatures] = useState<number[]>([]);
  const [pageCount, setPageCount] = useState<number>(1);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [breakdown, setBreakdown] = useState<QuoteBreakdown[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchOptions();
  }, []);

  useEffect(() => {
    calculateQuote();
  }, [selectedWebsiteType, selectedDesign, selectedFeatures, pageCount]);

  const fetchOptions = async () => {
    try {
      const response = await fetch('/api/options');
      const data = await response.json();
      setOptions(data.options);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching options:', error);
      setLoading(false);
    }
  };

  const calculateQuote = async () => {
    const selectedOptions = [];
    if (selectedWebsiteType) selectedOptions.push(selectedWebsiteType);
    if (selectedDesign) selectedOptions.push(selectedDesign);
    selectedOptions.push(...selectedFeatures);

    if (selectedOptions.length === 0) {
      setTotalPrice(0);
      setBreakdown([]);
      return;
    }

    try {
      const response = await fetch('/api/calculate-quote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selected_options: selectedOptions,
          page_count: pageCount,
        }),
      });
      const data = await response.json();
      setTotalPrice(data.total_price);
      setBreakdown(data.breakdown);
    } catch (error) {
      console.error('Error calculating quote:', error);
    }
  };

  const handleFeatureToggle = (featureId: number) => {
    setSelectedFeatures(prev => 
      prev.includes(featureId) 
        ? prev.filter(id => id !== featureId)
        : [...prev, featureId]
    );
  };

  const handleGetQuote = () => {
    const selectedOptions = [];
    if (selectedWebsiteType) selectedOptions.push(selectedWebsiteType);
    if (selectedDesign) selectedOptions.push(selectedDesign);
    selectedOptions.push(...selectedFeatures);

    const quoteData = {
      selectedOptions,
      pageCount,
      totalPrice,
      breakdown
    };
    
    localStorage.setItem('quoteData', JSON.stringify(quoteData));
    window.location.href = '/quote-result';
  };

  const getOptionsByCategory = (category: string) => {
    return options.filter(option => option.category === category);
  };

  const getIcon = (category: string, name: string) => {
    if (category === 'website_type') {
      if (name.includes('회사')) return <Globe className="w-6 h-6" />;
      if (name.includes('쇼핑몰')) return <ShoppingCart className="w-6 h-6" />;
      if (name.includes('포트폴리오')) return <FileText className="w-6 h-6" />;
      if (name.includes('블로그')) return <FileText className="w-6 h-6" />;
    }
    if (category === 'design') {
      return <Palette className="w-6 h-6" />;
    }
    if (category === 'feature') {
      if (name.includes('회원')) return <Users className="w-6 h-6" />;
      if (name.includes('예약')) return <Calendar className="w-6 h-6" />;
      if (name.includes('SNS')) return <Share2 className="w-6 h-6" />;
      if (name.includes('구글')) return <Chrome className="w-6 h-6" />;
      if (name.includes('네이버')) return <Globe className="w-6 h-6" />;
      if (name.includes('카카오')) return <Share2 className="w-6 h-6" />;
      if (name.includes('페이스북')) return <Facebook className="w-6 h-6" />;
      if (name.includes('애플')) return <Apple className="w-6 h-6" />;
      if (name.includes('반응형')) return <Smartphone className="w-6 h-6" />;
    }
    return <CheckCircle className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">견적 옵션을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">💰 Kiro-Quote</h1>
          <p className="text-xl text-gray-600">웹사이트 제작 견적을 실시간으로 확인해보세요</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Website Type Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">웹사이트 종류 선택</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getOptionsByCategory('website_type').map((option) => (
                  <div
                    key={option.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedWebsiteType === option.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedWebsiteType(option.id)}
                  >
                    <div className="flex items-center space-x-3">
                      {getIcon(option.category, option.name)}
                      <div>
                        <h3 className="font-medium text-gray-900">{option.name}</h3>
                        <p className="text-sm text-gray-600">{option.price.toLocaleString()}원</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Page Count */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">페이지 수</h2>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={pageCount}
                  onChange={(e) => setPageCount(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={pageCount}
                    onChange={(e) => setPageCount(parseInt(e.target.value) || 1)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center"
                  />
                  <span className="text-gray-600">페이지</span>
                </div>
              </div>
            </div>

            {/* Design Type */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">디자인 방식</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getOptionsByCategory('design').map((option) => (
                  <div
                    key={option.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedDesign === option.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedDesign(option.id)}
                  >
                    <div className="flex items-center space-x-3">
                      {getIcon(option.category, option.name)}
                      <div>
                        <h3 className="font-medium text-gray-900">{option.name}</h3>
                        <p className="text-sm text-gray-600">{option.price.toLocaleString()}원</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Features */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">필요 기능 선택</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getOptionsByCategory('feature').map((option) => (
                  <div
                    key={option.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedFeatures.includes(option.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleFeatureToggle(option.id)}
                  >
                    <div className="flex items-center space-x-3">
                      {getIcon(option.category, option.name)}
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{option.name}</h3>
                        <p className="text-sm text-gray-600">{option.price.toLocaleString()}원</p>
                      </div>
                      {selectedFeatures.includes(option.id) && (
                        <CheckCircle className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quote Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <div className="flex items-center space-x-2 mb-4">
                <Calculator className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-semibold text-gray-900">실시간 견적</h2>
              </div>
              
              {breakdown.length > 0 && (
                <div className="space-y-3 mb-6">
                  {breakdown.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">{item.name}</span>
                      <span className="text-sm font-medium">{item.price.toLocaleString()}원</span>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900">총 견적 금액</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {totalPrice.toLocaleString()}원
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleGetQuote}
                disabled={totalPrice === 0}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                견적서 확인하기
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}