import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useI18n } from '../i18n/i18n';

const Container = styled.div`
  min-height: 100vh;
  background: #f8fafc;
  padding: 0;
  margin: 0;
  width: 100%;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100vw;
    height: 100%;
    background: #f8fafc;
    z-index: -1;
  }
`;

const ContentWrapper = styled.div`
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-top: 2rem;
  margin-bottom: 2rem;
  padding: 2rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 2px solid #e5e7eb;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  color: #6b7280;
`;

const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Section = styled.div`
  background: #f9fafb;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
`;

const SectionTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const BookingSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const SummaryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
  
  &:last-child {
    border-bottom: none;
    font-weight: 700;
    font-size: 1.1rem;
    color: #1f2937;
    background: #f0f9ff;
    margin: 0 -1.5rem -1.5rem -1.5rem;
    padding: 1rem 1.5rem;
    border-radius: 0 0 12px 12px;
  }
`;

const SummaryLabel = styled.span`
  color: #6b7280;
  font-weight: 500;
`;

const SummaryValue = styled.span`
  color: #1f2937;
  font-weight: 600;
`;

const PaymentMethodSection = styled.div`
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
`;

const PaymentMethods = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

const PaymentMethod = styled.div<{ $selected?: boolean }>`
  padding: 1rem;
  border: 2px solid ${props => props.$selected ? '#3b82f6' : '#e5e7eb'};
  border-radius: 12px;
  background: ${props => props.$selected ? '#f0f9ff' : 'white'};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 1rem;
  
  &:hover {
    border-color: #3b82f6;
    background: #f8fafc;
  }
`;

const PaymentIcon = styled.div`
  font-size: 2rem;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 8px;
`;

const PaymentInfo = styled.div`
  flex: 1;
`;

const PaymentName = styled.h4`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.25rem 0;
`;

const PaymentDescription = styled.p`
  color: #6b7280;
  font-size: 0.9rem;
  margin: 0;
`;

const CardForm = styled.div`
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 1rem;
`;

const Required = styled.span`
  color: #dc2626;
  margin-left: 0.25rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  &::placeholder {
    color: #9ca3af;
  }
`;

const CardRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid #e5e7eb;
`;

const Button = styled.button<{ $variant?: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => props.$variant === 'primary' ? `
    background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
    color: white;
    
    &:hover {
      background: linear-gradient(135deg, #7c3aed 0%, #9333ea 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 25px -5px rgba(139, 92, 246, 0.4);
    }
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }
  ` : `
    background: white;
    color: #374151;
    border: 2px solid #e5e7eb;
    
    &:hover {
      border-color: #d1d5db;
      background: #f9fafb;
    }
  `}
`;

const ErrorMessage = styled.div`
  color: #dc2626;
  font-size: 0.9rem;
  margin-top: 0.5rem;
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #f3f4f6;
  border-radius: 50%;
  border-top-color: #3b82f6;
  animation: spin 1s ease-in-out infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const SecurityBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #059669;
  font-size: 0.9rem;
  font-weight: 500;
  margin-top: 1rem;
`;

interface PaymentFormData {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
  selectedMethod: string;
}

// 서비스 옵션 - 다국어 지원
const getServiceOptions = (lang: string) => {
  const services = {
    ko: [
      {
        id: 1,
        name: "기본 사주 상담",
        price: 29000,
        currency: 'KRW',
        description: "AI 기반 기본 사주 분석 및 상담"
      },
      {
        id: 2,
        name: "프리미엄 사주 상담",
        price: 49000,
        currency: 'KRW',
        description: "상세한 AI 분석 + 전통 사주 해석"
      },
      {
        id: 3,
        name: "VIP 종합 상담",
        price: 79000,
        currency: 'KRW',
        description: "종합 분석 + 개인 맞춤 조언 + 후속 상담"
      }
    ],
    en: [
      {
        id: 1,
        name: "Basic Saju Consultation",
        price: 22, // $22 (약 29,000원 / 1,300)
        currency: 'USD',
        description: "AI-based basic Saju analysis and consultation"
      },
      {
        id: 2,
        name: "Premium Saju Consultation",
        price: 38, // $38 (약 49,000원 / 1,300)
        currency: 'USD',
        description: "Detailed AI analysis + traditional Saju interpretation"
      },
      {
        id: 3,
        name: "VIP Comprehensive Consultation",
        price: 61, // $61 (약 79,000원 / 1,300)
        currency: 'USD',
        description: "Comprehensive analysis + personalized advice + follow-up consultation"
      }
    ],
    zh: [
      {
        id: 1,
        name: "基础四柱咨询",
        price: 161, // 161元 (약 29,000원 / 180)
        currency: 'CNY',
        description: "基于AI的基础四柱分析与咨询"
      },
      {
        id: 2,
        name: "高级四柱咨询",
        price: 272, // 272元 (약 49,000원 / 180)
        currency: 'CNY',
        description: "详细的AI分析 + 传统四柱解读"
      },
      {
        id: 3,
        name: "VIP综合咨询",
        price: 439, // 439元 (약 79,000원 / 180)
        currency: 'CNY',
        description: "综合分析 + 个人定制建议 + 后续咨询"
      }
    ],
    ja: [
      {
        id: 1,
        name: "基本四柱相談",
        price: 2900, // 2,900円 (약 29,000원 / 10)
        currency: 'JPY',
        description: "AIベースの基本四柱分析と相談"
      },
      {
        id: 2,
        name: "プレミアム四柱相談",
        price: 4900, // 4,900円 (약 49,000원 / 10)
        currency: 'JPY',
        description: "詳細なAI分析 + 伝統的な四柱解釈"
      },
      {
        id: 3,
        name: "VIP総合相談",
        price: 7900, // 7,900円 (약 79,000원 / 10)
        currency: 'JPY',
        description: "総合分析 + 個人カスタマイズアドバイス + フォローアップ相談"
      }
    ],
    es: [
      {
        id: 1,
        name: "Consulta Básica de Saju",
        price: 21, // €21 (약 29,000원 / 1,400)
        currency: 'EUR',
        description: "Análisis básico de Saju basado en IA y consulta"
      },
      {
        id: 2,
        name: "Consulta Premium de Saju",
        price: 35, // €35 (약 49,000원 / 1,400)
        currency: 'EUR',
        description: "Análisis detallado de IA + interpretación tradicional de Saju"
      },
      {
        id: 3,
        name: "Consulta Integral VIP",
        price: 56, // €56 (약 79,000원 / 1,400)
        currency: 'EUR',
        description: "Análisis integral + consejo personalizado + consulta de seguimiento"
      }
    ]
  };
  return services[lang as keyof typeof services] || services.en;
};

export default function Payment() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language } = useI18n();
  
  // URL 파라미터에서 예약 데이터 읽기
  const searchParams = new URLSearchParams(location.search);
  const bookingData = {
    name: searchParams.get('name') || '',
    phone: searchParams.get('phone') || '',
    email: searchParams.get('email') || '',
    selectedDate: searchParams.get('selectedDate') || '',
    selectedTime: searchParams.get('selectedTime') || '',
    selectedService: parseInt(searchParams.get('selectedService') || '1'),
    specialRequests: searchParams.get('specialRequests') || ''
  };
  
  // 서비스 옵션 가져오기 (언어별)
  const serviceOptions = getServiceOptions(language);
  
  // 선택된 서비스 정보 가져오기
  const selectedService = serviceOptions.find(service => service.id === bookingData.selectedService) || serviceOptions[0];
  
  const [formData, setFormData] = useState<PaymentFormData>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    selectedMethod: 'card'
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<PaymentFormData>>({});
  
  const getPaymentMethods = () => {
    const methods = {
      ko: [
        {
          id: 'card',
          name: '신용카드',
          description: 'VISA, MasterCard, AMEX 등',
          icon: '💳'
        },
        {
          id: 'bank',
          name: '무통장입금',
          description: '계좌이체',
          icon: '🏦'
        }
      ],
      en: [
        {
          id: 'card',
          name: 'Credit Card',
          description: 'VISA, MasterCard, AMEX, etc.',
          icon: '💳'
        },
        {
          id: 'bank',
          name: 'Bank Transfer',
          description: 'Direct deposit',
          icon: '🏦'
        }
      ],
      zh: [
        {
          id: 'card',
          name: '信用卡',
          description: 'VISA、万事达、美国运通等',
          icon: '💳'
        },
        {
          id: 'bank',
          name: '银行转账',
          description: '直接存款',
          icon: '🏦'
        }
      ],
      ja: [
        {
          id: 'card',
          name: 'クレジットカード',
          description: 'VISA、MasterCard、AMEXなど',
          icon: '💳'
        },
        {
          id: 'bank',
          name: '銀行振込',
          description: '口座振替',
          icon: '🏦'
        }
      ],
      es: [
        {
          id: 'card',
          name: 'Tarjeta de Crédito',
          description: 'VISA, MasterCard, AMEX, etc.',
          icon: '💳'
        },
        {
          id: 'bank',
          name: 'Transferencia Bancaria',
          description: 'Depósito directo',
          icon: '🏦'
        }
      ]
    };
    return methods[language as keyof typeof methods] || methods.en;
  };
  
  const paymentMethods = getPaymentMethods();
  
  const handleInputChange = (field: keyof PaymentFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // 에러 메시지 제거
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };
  
  const getErrorMessage = (key: string): string => {
    const messages: Record<string, Record<string, string>> = {
      cardNumber: {
        ko: '카드번호를 입력해주세요.',
        en: 'Please enter your card number.',
        zh: '请输入卡号。',
        ja: 'カード番号を入力してください。',
        es: 'Por favor ingrese su número de tarjeta.'
      },
      cardNumberFormat: {
        ko: '올바른 카드번호 형식이 아닙니다.',
        en: 'Invalid card number format.',
        zh: '卡号格式不正确。',
        ja: '正しいカード番号形式ではありません。',
        es: 'Formato de número de tarjeta inválido.'
      },
      expiryDate: {
        ko: '만료일을 입력해주세요.',
        en: 'Please enter the expiry date.',
        zh: '请输入到期日期。',
        ja: '有効期限を入力してください。',
        es: 'Por favor ingrese la fecha de vencimiento.'
      },
      expiryDateFormat: {
        ko: '올바른 만료일 형식이 아닙니다. (MM/YY)',
        en: 'Invalid expiry date format. (MM/YY)',
        zh: '到期日期格式不正确。(MM/YY)',
        ja: '正しい有効期限形式ではありません。(MM/YY)',
        es: 'Formato de fecha de vencimiento inválido. (MM/YY)'
      },
      cvv: {
        ko: 'CVV를 입력해주세요.',
        en: 'Please enter the CVV.',
        zh: '请输入CVV。',
        ja: 'CVVを入力してください。',
        es: 'Por favor ingrese el CVV.'
      },
      cvvFormat: {
        ko: '올바른 CVV 형식이 아닙니다.',
        en: 'Invalid CVV format.',
        zh: 'CVV格式不正确。',
        ja: '正しいCVV形式ではありません。',
        es: 'Formato de CVV inválido.'
      },
      cardholderName: {
        ko: '카드 소유자명을 입력해주세요.',
        en: 'Please enter the cardholder name.',
        zh: '请输入持卡人姓名。',
        ja: 'カード名義人を入力してください。',
        es: 'Por favor ingrese el nombre del titular de la tarjeta.'
      }
    };
    return messages[key]?.[language] || messages[key]?.['en'] || '';
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<PaymentFormData> = {};
    
    if (formData.selectedMethod === 'card') {
      if (!formData.cardNumber.trim()) newErrors.cardNumber = getErrorMessage('cardNumber');
      if (!formData.expiryDate.trim()) newErrors.expiryDate = getErrorMessage('expiryDate');
      if (!formData.cvv.trim()) newErrors.cvv = getErrorMessage('cvv');
      if (!formData.cardholderName.trim()) newErrors.cardholderName = getErrorMessage('cardholderName');
      
      // 카드번호 형식 검증 (16자리 숫자)
      const cardNumberRegex = /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/;
      if (formData.cardNumber && !cardNumberRegex.test(formData.cardNumber.replace(/\s/g, ''))) {
        newErrors.cardNumber = getErrorMessage('cardNumberFormat');
      }
      
      // 만료일 형식 검증 (MM/YY)
      const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
      if (formData.expiryDate && !expiryRegex.test(formData.expiryDate)) {
        newErrors.expiryDate = getErrorMessage('expiryDateFormat');
      }
      
      // CVV 형식 검증 (3-4자리 숫자)
      const cvvRegex = /^\d{3,4}$/;
      if (formData.cvv && !cvvRegex.test(formData.cvv)) {
        newErrors.cvv = getErrorMessage('cvvFormat');
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      // TODO: 실제 결제 API 호출
      await new Promise(resolve => setTimeout(resolve, 3000)); // 3초 대기 (결제 처리 시뮬레이션)
      
      const successMessages = {
        ko: '결제가 완료되었습니다! 예약이 확정되었습니다.',
        en: 'Payment completed! Your reservation has been confirmed.',
        zh: '支付完成！您的预约已确认。',
        ja: 'お支払いが完了しました！ご予約が確定しました。',
        es: '¡Pago completado! Su reserva ha sido confirmada.'
      };
      
      alert(successMessages[language as keyof typeof successMessages] || successMessages.en);
      navigate(`/business/${id}`);
    } catch (error) {
      const errorMessages = {
        ko: '결제 중 오류가 발생했습니다. 다시 시도해주세요.',
        en: 'An error occurred during payment. Please try again.',
        zh: '支付过程中发生错误。请重试。',
        ja: 'お支払い中にエラーが発生しました。もう一度お試しください。',
        es: 'Ocurrió un error durante el pago. Por favor intente nuevamente.'
      };
      
      alert(errorMessages[language as keyof typeof errorMessages] || errorMessages.en);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCancel = () => {
    // 예약 페이지로 돌아갈 때 URL 파라미터를 유지
    const searchParams = new URLSearchParams({
      name: bookingData.name,
      phone: bookingData.phone,
      email: bookingData.email,
      selectedDate: bookingData.selectedDate,
      selectedTime: bookingData.selectedTime,
      selectedService: bookingData.selectedService.toString(),
      specialRequests: bookingData.specialRequests
    });
    
    navigate(`/business/${id}/booking?${searchParams.toString()}`);
  };
  
  const formatPrice = (price: number, currency: string) => {
    switch (currency) {
      case 'KRW':
        return `₩${price.toLocaleString()}`;
      case 'USD':
        return `$${price.toFixed(2)}`;
      case 'EUR':
        return `€${price.toFixed(2)}`;
      case 'JPY':
        return `¥${price.toLocaleString()}`;
      case 'CNY':
        return `¥${price.toLocaleString()}`;
      default:
        return `₩${price.toLocaleString()}`;
    }
  };
  
  const formatCardNumber = (value: string) => {
    // 카드번호에 공백 추가
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };
  
  const formatExpiryDate = (value: string) => {
    // 만료일 형식 (MM/YY)
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
    }
    return v;
  };
  
  return (
    <Container>
      <ContentWrapper>
        <Header>
          <Title>{language === 'ko' ? '결제하기' : language === 'en' ? 'Payment' : language === 'zh' ? '支付' : language === 'ja' ? 'お支払い' : 'Pago'}</Title>
          <Subtitle>
            {language === 'ko' ? '안전하고 빠른 결제를 진행해주세요' : 
             language === 'en' ? 'Please proceed with safe and fast payment' :
             language === 'zh' ? '请进行安全快捷的支付' :
             language === 'ja' ? '安全で迅速なお支払いを進めてください' :
             'Por favor proceda con un pago seguro y rápido'}
          </Subtitle>
        </Header>
        
        <TwoColumnLayout>
          <LeftColumn>
            {/* 예약 요약 */}
            <Section>
              <SectionTitle>
                📋 {language === 'ko' ? '예약 요약' : language === 'en' ? 'Booking Summary' : language === 'zh' ? '预约摘要' : language === 'ja' ? '予約サマリー' : 'Resumen de Reserva'}
              </SectionTitle>
              <BookingSummary>
                <SummaryItem>
                  <SummaryLabel>{language === 'ko' ? '업체명' : language === 'en' ? 'Business' : language === 'zh' ? '企业名称' : language === 'ja' ? '事業者名' : 'Negocio'}</SummaryLabel>
                  <SummaryValue>{language === 'ko' ? 'AI 사주 분석' : language === 'en' ? 'AI Saju Analysis' : language === 'zh' ? 'AI四柱分析' : language === 'ja' ? 'AI四柱分析' : 'Análisis Saju IA'}</SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>{language === 'ko' ? '서비스' : language === 'en' ? 'Service' : language === 'zh' ? '服务' : language === 'ja' ? 'サービス' : 'Servicio'}</SummaryLabel>
                  <SummaryValue>{selectedService.name}</SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>{language === 'ko' ? '예약일시' : language === 'en' ? 'Date & Time' : language === 'zh' ? '预约日期时间' : language === 'ja' ? '予約日時' : 'Fecha y Hora'}</SummaryLabel>
                  <SummaryValue>
                    {bookingData.selectedDate && new Date(bookingData.selectedDate).toLocaleDateString(language === 'ko' ? 'ko-KR' : language === 'en' ? 'en-US' : language === 'zh' ? 'zh-CN' : language === 'ja' ? 'ja-JP' : 'es-ES')} {bookingData.selectedTime}
                  </SummaryValue>
                </SummaryItem>
                <SummaryItem>
                  <SummaryLabel>{language === 'ko' ? '예약자' : language === 'en' ? 'Reserved by' : language === 'zh' ? '预约人' : language === 'ja' ? '予約者' : 'Reservado por'}</SummaryLabel>
                  <SummaryValue>{bookingData.name}</SummaryValue>
                </SummaryItem>
                {bookingData.specialRequests && (
                  <SummaryItem>
                    <SummaryLabel>{language === 'ko' ? '특별 요청사항' : language === 'en' ? 'Special Requests' : language === 'zh' ? '特殊要求' : language === 'ja' ? '特別なリクエスト' : 'Solicitudes Especiales'}</SummaryLabel>
                    <SummaryValue>{bookingData.specialRequests}</SummaryValue>
                  </SummaryItem>
                )}
                <SummaryItem>
                  <SummaryLabel>{language === 'ko' ? '총 결제금액' : language === 'en' ? 'Total Amount' : language === 'zh' ? '总支付金额' : language === 'ja' ? '合計金額' : 'Monto Total'}</SummaryLabel>
                  <SummaryValue>{formatPrice(selectedService.price, selectedService.currency || 'KRW')}</SummaryValue>
                </SummaryItem>
              </BookingSummary>
            </Section>
          </LeftColumn>
          
          <RightColumn>
            {/* 결제 방법 선택 */}
            <PaymentMethodSection>
              <SectionTitle>
                💳 {language === 'ko' ? '결제 방법' : language === 'en' ? 'Payment Method' : language === 'zh' ? '支付方式' : language === 'ja' ? 'お支払い方法' : 'Método de Pago'}
              </SectionTitle>
              <PaymentMethods>
                {paymentMethods.map((method) => (
                  <PaymentMethod
                    key={method.id}
                    $selected={formData.selectedMethod === method.id}
                    onClick={() => handleInputChange('selectedMethod', method.id)}
                  >
                    <PaymentIcon>{method.icon}</PaymentIcon>
                    <PaymentInfo>
                      <PaymentName>{method.name}</PaymentName>
                      <PaymentDescription>{method.description}</PaymentDescription>
                    </PaymentInfo>
                  </PaymentMethod>
                ))}
              </PaymentMethods>
              
              {/* 신용카드 폼 */}
              {formData.selectedMethod === 'card' && (
                <CardForm>
                  <FormGroup>
                    <Label>
                      {language === 'ko' ? '카드번호' : language === 'en' ? 'Card Number' : language === 'zh' ? '卡号' : language === 'ja' ? 'カード番号' : 'Número de Tarjeta'} <Required>*</Required>
                    </Label>
                    <Input
                      type="text"
                      value={formData.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                    />
                    {errors.cardNumber && <ErrorMessage>{errors.cardNumber}</ErrorMessage>}
                  </FormGroup>
                  
                  <CardRow>
                    <FormGroup>
                      <Label>
                        {language === 'ko' ? '만료일' : language === 'en' ? 'Expiry Date' : language === 'zh' ? '到期日期' : language === 'ja' ? '有効期限' : 'Fecha de Vencimiento'} <Required>*</Required>
                      </Label>
                      <Input
                        type="text"
                        value={formData.expiryDate}
                        onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                        placeholder="MM/YY"
                        maxLength={5}
                      />
                      {errors.expiryDate && <ErrorMessage>{errors.expiryDate}</ErrorMessage>}
                    </FormGroup>
                    
                    <FormGroup>
                      <Label>
                        CVV <Required>*</Required>
                      </Label>
                      <Input
                        type="text"
                        value={formData.cvv}
                        onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        maxLength={4}
                      />
                      {errors.cvv && <ErrorMessage>{errors.cvv}</ErrorMessage>}
                    </FormGroup>
                  </CardRow>
                  
                  <FormGroup>
                    <Label>
                      {language === 'ko' ? '카드 소유자명' : language === 'en' ? 'Cardholder Name' : language === 'zh' ? '持卡人姓名' : language === 'ja' ? 'カード名義人' : 'Nombre del Titular'} <Required>*</Required>
                    </Label>
                    <Input
                      type="text"
                      value={formData.cardholderName}
                      onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                      placeholder={language === 'ko' ? '홍길동' : language === 'en' ? 'John Doe' : language === 'zh' ? '张三' : language === 'ja' ? '山田太郎' : 'Juan Pérez'}
                    />
                    {errors.cardholderName && <ErrorMessage>{errors.cardholderName}</ErrorMessage>}
                  </FormGroup>
                  
                  <SecurityBadge>
                    🔒 {language === 'ko' ? 'SSL 보안 연결로 안전하게 처리됩니다' : 
                         language === 'en' ? 'Securely processed with SSL encryption' :
                         language === 'zh' ? '通过SSL安全连接安全处理' :
                         language === 'ja' ? 'SSLセキュア接続で安全に処理されます' :
                         'Procesado de forma segura con conexión SSL'}
                  </SecurityBadge>
                </CardForm>
              )}
              
              {/* 다른 결제 방법 선택 시 */}
              {formData.selectedMethod !== 'card' && (
                <div style={{ 
                  padding: '2rem', 
                  textAlign: 'center', 
                  color: '#6b7280',
                  background: '#f9fafb',
                  borderRadius: '8px',
                  marginTop: '1.5rem'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>
                    {paymentMethods.find(m => m.id === formData.selectedMethod)?.icon}
                  </div>
                  <p>
                    {language === 'ko' ? `${paymentMethods.find(m => m.id === formData.selectedMethod)?.name} 결제는 준비 중입니다.` :
                     language === 'en' ? `${paymentMethods.find(m => m.id === formData.selectedMethod)?.name} payment is being prepared.` :
                     language === 'zh' ? `${paymentMethods.find(m => m.id === formData.selectedMethod)?.name} 支付正在准备中。` :
                     language === 'ja' ? `${paymentMethods.find(m => m.id === formData.selectedMethod)?.name} のお支払いは準備中です。` :
                     `El pago con ${paymentMethods.find(m => m.id === formData.selectedMethod)?.name} está en preparación.`}
                  </p>
                  <p>
                    {language === 'ko' ? '신용카드 결제를 이용해주세요.' :
                     language === 'en' ? 'Please use credit card payment.' :
                     language === 'zh' ? '请使用信用卡支付。' :
                     language === 'ja' ? 'クレジットカード決済をご利用ください。' :
                     'Por favor use el pago con tarjeta de crédito.'}
                  </p>
                </div>
              )}
            </PaymentMethodSection>
          </RightColumn>
        </TwoColumnLayout>
        
        <ButtonGroup>
          <Button type="button" onClick={handleCancel}>
            {language === 'ko' ? '이전으로' : language === 'en' ? 'Back' : language === 'zh' ? '返回' : language === 'ja' ? '戻る' : 'Atrás'}
          </Button>
          <Button type="submit" $variant="primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <LoadingSpinner /> : 
             `${formatPrice(selectedService.price, selectedService.currency || 'KRW')} ${language === 'ko' ? '결제하기' : language === 'en' ? 'Pay Now' : language === 'zh' ? '立即支付' : language === 'ja' ? '支払う' : 'Pagar Ahora'}`}
          </Button>
        </ButtonGroup>
      </ContentWrapper>
    </Container>
  );
}
