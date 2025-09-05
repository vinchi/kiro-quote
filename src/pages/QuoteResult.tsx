import { useState, useEffect } from 'react';
import { CheckCircle, Download, Share2, ArrowLeft, Calendar, User, Phone, Mail } from 'lucide-react';

interface QuoteBreakdown {
  id: number;
  name: string;
  category: string;
  price: number;
}

interface QuoteData {
  selectedOptions: number[];
  pageCount: number;
  totalPrice: number;
  breakdown: QuoteBreakdown[];
}

export default function QuoteResult() {
  const [quoteData, setQuoteData] = useState<QuoteData | null>(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: ''
  });
  const [showContactForm, setShowContactForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const savedQuoteData = localStorage.getItem('quoteData');
    if (savedQuoteData) {
      setQuoteData(JSON.parse(savedQuoteData));
    } else {
      // Redirect back to home if no quote data
      window.location.href = '/';
    }
  }, []);

  const handleSaveQuote = async () => {
    if (!quoteData || !customerInfo.name || !customerInfo.email) {
      alert('고객 정보를 모두 입력해주세요.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_name: customerInfo.name,
          customer_email: customerInfo.email,
          customer_phone: customerInfo.phone,
          customer_company: customerInfo.company,
          selected_options: quoteData.selectedOptions,
          page_count: quoteData.pageCount,
          total_price: quoteData.totalPrice,
          message: customerInfo.message
        }),
      });

      if (response.ok) {
        alert('견적서가 성공적으로 저장되었습니다!');
        setShowContactForm(false);
      } else {
        alert('견적서 저장 중 오류가 발생했습니다.');
      }
    } catch (error) {
      console.error('Error saving quote:', error);
      alert('견적서 저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Kiro-Quote 견적서',
          text: `웹사이트 제작 견적: ${quoteData?.totalPrice.toLocaleString()}원`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('공유 취소됨');
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
      alert('링크가 클립보드에 복사되었습니다!');
    }
  };

  const goBack = () => {
    window.location.href = '/';
  };

  if (!quoteData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">견적서를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={goBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>다시 견적내기</span>
          </button>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={handleShare}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>공유하기</span>
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>인쇄하기</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quote Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quote Summary */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">💰 웹사이트 제작 견적서</h1>
                <p className="text-gray-600">Kiro-Quote에서 생성된 견적서입니다</p>
                <div className="flex items-center justify-center space-x-2 mt-4 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date().toLocaleDateString('ko-KR')}</span>
                </div>
              </div>

              {/* Quote Breakdown */}
              <div className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  견적 상세 내역
                </h2>
                
                <div className="space-y-3">
                  {quoteData.breakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <div>
                          <span className="font-medium text-gray-900">{item.name}</span>
                          <span className="text-sm text-gray-500 ml-2">({item.category})</span>
                        </div>
                      </div>
                      <span className="font-semibold text-gray-900">
                        {item.price.toLocaleString()}원
                      </span>
                    </div>
                  ))}
                  
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-medium text-gray-900">페이지 수</span>
                    </div>
                    <span className="font-semibold text-gray-900">{quoteData.pageCount}페이지</span>
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="border-t-2 border-gray-200 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">총 견적 금액</span>
                  <span className="text-3xl font-bold text-blue-600">
                    {quoteData.totalPrice.toLocaleString()}원
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  * 부가세 별도, 실제 견적은 상담 후 조정될 수 있습니다.
                </p>
              </div>
            </div>

            {/* Project Timeline */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">예상 제작 일정</h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-600">1</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">기획 및 디자인</h3>
                    <p className="text-sm text-gray-600">7-10일</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-600">2</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">개발 및 구현</h3>
                    <p className="text-sm text-gray-600">{Math.ceil(quoteData.pageCount * 1.5)}-{Math.ceil(quoteData.pageCount * 2)}일</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-600">3</span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">테스트 및 배포</h3>
                    <p className="text-sm text-gray-600">3-5일</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>총 예상 기간:</strong> {Math.ceil(quoteData.pageCount * 1.5) + 10}-{Math.ceil(quoteData.pageCount * 2) + 15}일
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">견적 문의하기</h2>
              
              {!showContactForm ? (
                <div className="text-center">
                  <p className="text-gray-600 mb-6">
                    정확한 견적과 상담을 위해 연락처를 남겨주세요.
                  </p>
                  <button
                    onClick={() => setShowContactForm(true)}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  >
                    문의하기
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      이름 *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="홍길동"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      이메일 *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="example@email.com"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      연락처
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="010-1234-5678"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      회사명
                    </label>
                    <input
                      type="text"
                      value={customerInfo.company}
                      onChange={(e) => setCustomerInfo({...customerInfo, company: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="(주)회사명"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      추가 요청사항
                    </label>
                    <textarea
                      value={customerInfo.message}
                      onChange={(e) => setCustomerInfo({...customerInfo, message: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="추가로 필요한 기능이나 요청사항을 입력해주세요."
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowContactForm(false)}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      onClick={handleSaveQuote}
                      disabled={saving || !customerInfo.name || !customerInfo.email}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      {saving ? '저장 중...' : '견적 요청'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}