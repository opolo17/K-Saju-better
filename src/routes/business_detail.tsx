import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useI18n } from '../i18n/i18n';
import { supabase } from '../supabase';
import homeBg from '../assets/home_bg.jpg';
import { 
  StarIcon as StarIconOutline,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  ClockIcon,
  CameraIcon,
  ChevronUpIcon,
  SparklesIcon,
  HeartIcon,
  CurrencyDollarIcon,
  BriefcaseIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  MinusIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

// Language-specific font configurations
const getFontFamily = (language: string, type: 'heading' | 'body' | 'accent' | 'price') => {
  const fontConfigs = {
    ko: {
      heading: "'Song Myung', 'Stylish', 'Kirang Haerang', serif",
      body: "'Noto Sans KR', 'Jua', sans-serif",
      accent: "'Gugi', 'Song Myung', cursive",
      price: "'Noto Serif KR', 'Song Myung', serif"
    },
    en: {
      heading: "'Cinzel', 'Cormorant Garamond', serif",
      body: "system-ui, -apple-system, 'Segoe UI', sans-serif",
      accent: "'Crimson Text', 'Cinzel', serif",
      price: "'Cinzel', 'Cormorant Garamond', serif"
    },
    ja: {
      heading: "'Sawarabi Mincho', 'Noto Serif JP', serif",
      body: "'Noto Sans JP', 'Hiragino Sans', sans-serif",
      accent: "'Noto Serif JP', 'Sawarabi Mincho', serif",
      price: "'Noto Serif JP', serif"
    },
    zh: {
      heading: "'Ma Shan Zheng', 'Noto Serif SC', serif",
      body: "'Noto Sans SC', 'PingFang SC', sans-serif",
      accent: "'Ma Shan Zheng', 'Noto Serif SC', serif",
      price: "'Noto Serif SC', serif"
    },
    es: {
      heading: "'Cinzel', 'Cormorant Garamond', serif",
      body: "system-ui, -apple-system, 'Segoe UI', sans-serif",
      accent: "'Crimson Text', 'Cinzel', serif",
      price: "'Cinzel', 'Cormorant Garamond', serif"
    }
  };
  
  return fontConfigs[language as keyof typeof fontConfigs]?.[type] || fontConfigs.en[type];
};

const Container = styled.div<{ $language: string }>`
  min-height: 100vh;
  background: #ffffff;
  padding: 0;
  margin: 0;
  width: 100%;
  position: relative;
  overflow-x: hidden;
  font-family: ${props => getFontFamily(props.$language, 'body')};
  
  @media (max-width: 768px) {
    padding: 0;
  }
`;

const ContentWrapper = styled.div<{ $isNavFixed: boolean; $language: string }>`
  max-width: 1120px;
  margin: 0 auto;
  background: #ffffff;
  padding: 0;
  width: 100%;
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  
  @media (max-width: 768px) {
    padding: 0;
    display: flex;
    flex-direction: column;
  }
`;

// 이미지 갤러리 - Airbnb 스타일
const ImageGallery = styled.div`
  position: relative;
  height: 480px;
  overflow: hidden;
  border-radius: 12px;
  margin: 24px;
  
  @media (max-width: 768px) {
    height: 320px;
    margin: 16px;
    border-radius: 8px;
  }
  
  @media (max-width: 480px) {
    height: 280px;
    margin: 12px;
    border-radius: 6px;
  }
`;

const GalleryContainer = styled.div<{ translateX: number }>`
  display: flex;
  gap: 8px;
  transition: transform 0.5s ease;
  transform: translateX(${props => props.translateX}%);
`;

const MainImage = styled.div<{ $imageUrl?: string }>`
  background: ${props => props.$imageUrl ? `url(${props.$imageUrl})` : '#f7f7f7'};
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #717171;
  font-size: 1rem;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.2s ease;
  grid-row: 1 / 3;
  
  &:hover {
    filter: brightness(0.96);
  }
  
  @media (max-width: 768px) {
    grid-row: 1;
    font-size: 0.9rem;
  }
`;

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
  height: 100%;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
  }
`;

const ThumbnailImage = styled.div<{ $imageUrl?: string }>`
  background: ${props => props.$imageUrl ? `url(${props.$imageUrl})` : '#f7f7f7'};
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #717171;
  font-size: 0.9rem;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    filter: brightness(0.96);
  }
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const ShowAllPhotosButton = styled.button`
  position: absolute;
  bottom: 16px;
  right: 16px;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  color: #222222;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  
  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
  
  @media (max-width: 768px) {
    bottom: 12px;
    right: 12px;
    padding: 6px 12px;
    font-size: 13px;
  }
`;

/* removed legacy MoreOverlayButton variants */


const GalleryNavButton = styled.button<{ position: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${props => props.position === 'left' ? 'left: 16px;' : 'right: 16px;'}
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(0, 0, 0, 0.7);
    transform: translateY(-50%) scale(1.1);
  }
`;

// 업체 정보 헤더
const BusinessInfoHeader = styled.div`
  padding: 2rem 0;
  border-bottom: 1px solid #e5e7eb;
`;

const BusinessName = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const BusinessAddress = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 1rem;
  margin-bottom: 1rem;
`;

const BusinessRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const StarIcon = styled.span`
  color: #fbbf24;
  font-size: 1.2rem;
`;

const BusinessRatingText = styled.span`
  color: #374151;
  font-weight: 500;
`;

const BusinessInfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BusinessHours = styled.div`
  color: #059669;
  font-weight: 500;
  font-size: 1rem;
`;

// Airbnb 스타일 네비게이션
const ScrollNavigation = styled.div<{ isFixed: boolean }>`
  display: flex;
  align-items: center;
  padding: 16px 24px;
  background: #ffffff;
  border-bottom: 1px solid #ebebeb;
  position: ${props => props.isFixed ? 'fixed' : 'sticky'};
  top: ${props => props.isFixed ? '80px' : '80px'};
  left: 0;
  right: 0;
  z-index: 100;
  box-shadow: ${props => props.isFixed ? '0 1px 2px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.05)' : 'none'};
  transition: all 0.2s ease;
  
  @media (max-width: 768px) {
    padding: 12px 16px;
    top: ${props => props.isFixed ? '60px' : '60px'};
  }
`;

const NavButtons = styled.div`
  display: flex;
  gap: 8px;
  
  @media (max-width: 768px) {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    
    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

const NavButton = styled.button<{ $active?: boolean }>`
  padding: 12px 16px;
  border: none;
  background: transparent;
  color: ${props => props.$active ? '#222222' : '#717171'};
  font-weight: ${props => props.$active ? '600' : '400'};
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  border-radius: 8px;
  border-bottom: ${props => props.$active ? '2px solid #222222' : '2px solid transparent'};
  
  &:hover {
    color: #222222;
    background: #f7f7f7;
  }
  
  @media (max-width: 768px) {
    padding: 8px 12px;
    font-size: 14px;
    flex-shrink: 0;
  }
`;

const NavPriceSection = styled.div<{ showBottomPrice: boolean }>`
  display: ${props => props.showBottomPrice ? 'none' : 'flex'};
  align-items: center;
  gap: 16px;
  margin-left: auto;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const PriceDisplay = styled.div`
  font-weight: 700;
  font-size: 18px;
  color: #111827;
  display: flex;
  align-items: baseline;
  gap: 4px;
  
  .currency {
    font-size: 22px;
    font-weight: 800;
  }
  
  .period {
    font-size: 14px;
    font-weight: 500;
    color: #6b7280;
  }
`;

const BookingButton = styled.button`
  background: #6210CC;
  color: white;
  border: 2px solid rgba(139, 92, 246, 0.4);
  border-radius: 999px;
  padding: 12px 20px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 120px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -150%;
    width: 200%;
    height: 200%;
    background: linear-gradient(
      45deg,
      transparent 20%,
      rgba(255, 255, 255, 0.4) 50%,
      transparent 80%
    );
    transform: rotate(45deg);
    animation: shine 3s ease-in-out infinite;
  }
  
  @keyframes shine {
    0% {
      left: -150%;
      opacity: 0;
    }
    50% {
      opacity: 1;
    }
    100% {
      left: 150%;
      opacity: 0;
    }
  }
  
  &:hover {
    background: #4c1d95;
    border-color: rgba(139, 92, 246, 0.7);
    transform: translateY(-1px);
  }
`;

// 하단 고정 바 (모바일 + 데스크톱)
const MobileBottomBar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-top: 1px solid #ebebeb;
  padding: 16px 24px;
  display: none;
  align-items: center;
  justify-content: space-between;
  z-index: 200;
  box-shadow: 0 -1px 3px rgba(0, 0, 0, 0.1);
  
  @media (max-width: 768px) {
    display: flex;
  }
  
  /* 데스크톱에서도 스크롤 시 표시 */
  @media (min-width: 769px) {
    display: ${() => 'flex'};
  }
`;

const MobilePriceDisplay = styled.div`
  font-weight: 700;
  font-size: 18px;
  color: #111827;
  display: flex;
  align-items: baseline;
  gap: 4px;
  
  .currency {
    font-size: 22px;
    font-weight: 800;
  }
  
  .period {
    font-size: 14px;
    font-weight: 600;
    color: #6b7280;
  }
`;

const MobileBookingButton = styled.button`
  background: #6210CC;
  color: white;
  border: 2px solid rgba(139, 92, 246, 0.4);
  border-radius: 999px;
  padding: 12px 20px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  flex: 1;
  max-width: 200px;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -150%;
    width: 200%;
    height: 200%;
    background: linear-gradient(
      45deg,
      transparent 20%,
      rgba(255, 255, 255, 0.4) 50%,
      transparent 80%
    );
    transform: rotate(45deg);
    animation: shine 3s ease-in-out infinite;
  }
  
  @keyframes shine {
    0% {
      left: -150%;
      opacity: 0;
    }
    50% {
      opacity: 1;
    }
    100% {
      left: 150%;
      opacity: 0;
    }
  }
  
  &:hover {
    background: #4c1d95;
    border-color: rgba(139, 92, 246, 0.7);
  }
`;

// 위로 올라가기 버튼
const ScrollToTopButton = styled.button<{ visible: boolean; showBottomPrice: boolean }>`
  position: fixed;
  bottom: ${props => props.showBottomPrice ? '88px' : '24px'}; /* couple with bottom bar */
  right: ${props => {
    if (!props.showBottomPrice) return '24px';
    // Align to right edge of bottom bar: 50% + (1120px/2) - 24px = 50% + 536px
    return 'calc(50% - 536px)';
  }};
  width: 50px;
  height: 50px;
  background: #6210CC;
  border: 2px solid rgba(139, 92, 246, 0.4);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: ${props => props.visible ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: bold;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  
  &:hover {
    background: #4c1d95;
    border-color: rgba(139, 92, 246, 0.7);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(139, 92, 246, 0.4);
  }
  
  @media (max-width: 768px) {
    bottom: ${props => props.showBottomPrice ? '88px' : '24px'};
    right: ${props => {
      if (!props.showBottomPrice) return '16px';
      // Mobile: align to right edge of content
      return '16px';
    }};
    width: 45px;
    height: 45px;
    font-size: 1.1rem;
  }
  
`;

// Copy success toast notification
const CopyToast = styled.div<{ visible: boolean }>`
  position: fixed;
  top: 20px;
  right: 20px;
  background: #059669;
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateX(${props => props.visible ? '0' : '100%'});
  opacity: ${props => props.visible ? '1' : '0'};
  transition: all 0.3s ease;
  z-index: 1100;
  display: flex;
  align-items: center;
  gap: 8px;
  
  @media (max-width: 768px) {
    top: 10px;
    right: 10px;
    font-size: 13px;
    padding: 10px 14px;
  }
`;

/* removed legacy PriceBookingSection and duplicate BookingButton */

// Airbnb 스타일 메인 레이아웃
const MainLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 80px;
  padding: 0 24px;
  margin: 48px 0;
  
  @media (max-width: 1128px) {
    gap: 40px;
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 0 16px;
    margin: 24px 0;
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  
  @media (max-width: 768px) {
    order: 1;
  }
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  
  @media (max-width: 768px) {
    order: 2;
  }
`;

// 깔끔한 정보 카드
const InfoCard = styled.div`
  background: #ffffff;
  border: 1px solid #dddddd;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }
`;

const CardTitle = styled.h3`
  font-size: 22px;
  font-weight: 600;
  color: #222222;
  margin-bottom: 24px;
  line-height: 1.3;
`;

const BusinessInfoItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
  gap: 1rem;
  
  &:last-child {
    border-bottom: none;
  }
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const BusinessInfoLabel = styled.span`
  color: #6b7280;
  font-weight: 500;
  min-width: 100px;
  flex-shrink: 0;
  
  @media (max-width: 768px) {
    min-width: auto;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }
`;

const BusinessInfoValue = styled.span`
  color: #6b7280;
  font-weight: 400;
  font-size: 14px;
  white-space: pre-line;
  word-break: break-word;
  line-height: 1.5;
  max-width: 200px;
  cursor: pointer;
  transition: color 0.2s ease;
  user-select: text;
  
  &:hover {
    color: #374151;
    background-color: #f9fafb;
    border-radius: 4px;
    padding: 2px 4px;
  }
  
  &:active {
    background-color: #e5e7eb;
  }
  
  @media (max-width: 768px) {
    max-width: 100%;
    font-size: 13px;
    flex: 1;
  }
`;

// 예약 카드 (Airbnb 스타일)
const BookingCard = styled.div`
  background: #ffffff;
  border: 1px solid #dddddd;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  position: sticky;
  top: 24px;
`;

const ReviewSummaryHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const OverallScore = styled.div`
  font-size: 3rem;
  font-weight: 700;
  color: #1f2937;
`;

const ScoreLabel = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
  margin-top: 0.25rem;
  white-space: nowrap;
`;

const ReviewCount = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #3b82f6;
  font-size: 0.9rem;
`;

const ReviewCategories = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
`;

const ReviewCategory = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
`;

const CategoryName = styled.span`
  color: #374151;
`;

const CategoryScore = styled.span`
  color: #1f2937;
  font-weight: 600;
`;


// 간단한 섹션
const Section = styled.section`
  padding-bottom: 24px;
  border-bottom: 1px solid #ebebeb;
  
  &:last-child {
    border-bottom: none;
  }
`;

const MapContainer = styled.div`
  width: 100%;
  height: 320px;
  border-radius: 12px;
  overflow: hidden;
  background: #f3f4f6;
  position: relative;
`;

const MapAddressOverlay = styled.div`
  position: absolute;
  bottom: 12px;
  left: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.95);
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 12px;
  color: #111827;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
`;

const MapNotice = styled.div`
  background: #fffbeb;
  color: #92400e;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
`;

const MapButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
  
  &:hover {
    background: #2563eb;
  }
`;

const LocationRating = styled.div`
  text-align: center;
`;

const LocationScore = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #059669;
  margin-bottom: 0.25rem;
`;

const LocationLabel = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
`;

// 섹션 스타일
const ContentSection = styled.section`
  margin-bottom: 4rem;
  scroll-margin-top: 100px;
  position: relative;
  z-index: 2;
`;

const SectionHeader = styled.h2<{ $language?: string }>`
  font-family: ${props => props.$language ? getFontFamily(props.$language, 'heading') : 'inherit'};
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 24px;
  line-height: 1.3;
`;

const BackButton = styled.button`
  position: absolute;
  top: 2rem;
  left: 2rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
  }
`;

const BusinessIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const BusinessTitle = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 0.5rem;
`;

const BusinessSubtitle = styled.p`
  font-size: 1.2rem;
  text-align: center;
  opacity: 0.9;
`;

const Content = styled.div`
  padding: 3rem;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 3rem;
  margin-bottom: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`;

/* removed legacy duplicates: MainInfo/Sidebar/Section/MysticalSectionTitle */

const Description = styled.p`
  font-size: 1.1rem;
  line-height: 1.6;
  color: #4b5563;
  margin-bottom: 1.5rem;
`;

const FeaturesList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
  
  &:last-child {
    border-bottom: none;
  }
`;

const FeatureIcon = styled.span`
  font-size: 1.2rem;
`;

const FeatureText = styled.span`
  color: #374151;
`;

const PriceCard = styled.div`
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  margin-bottom: 2rem;
`;

const Price = styled.div`
  font-size: 2.5rem;
  font-weight: 700;
  color: #059669;
  margin-bottom: 0.5rem;
`;

const PriceDescription = styled.p`
  color: #6b7280;
  margin-bottom: 1.5rem;
`;

const RatingSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const Stars = styled.div`
  display: flex;
  gap: 2px;
`;

const Star = styled.span<{ filled: boolean }>`
  color: ${props => props.filled ? '#fbbf24' : '#e5e7eb'};
  font-size: 1.5rem;
`;

const RatingText = styled.span`
  color: #6b7280;
  font-size: 1.1rem;
`;

const BookButton = styled.button`
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px -5px rgba(102, 126, 234, 0.4);
  }
`;

const ContactInfo = styled.div`
  background: #f3f4f6;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const ContactIcon = styled.span`
  font-size: 1.2rem;
  color: #6b7280;
`;

const ContactText = styled.span`
  color: #374151;
`;

const ReviewsSection = styled.div`
  margin-top: 3rem;
  padding-top: 3rem;
  border-top: 2px solid #e5e7eb;
`;

const ReviewsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const ReviewCard = styled.div`
  background: #f9fafb;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const ReviewerName = styled.span`
  font-weight: 600;
  color: #1f2937;
`;

const ReviewDate = styled.span`
  color: #6b7280;
  font-size: 0.9rem;
`;

const ReviewRating = styled.div`
  display: flex;
  gap: 2px;
  margin-bottom: 0.5rem;
`;

const ReviewText = styled.p`
  color: #4b5563;
  line-height: 1.5;
`;


// 이미지 모달 스타일
const ImageModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const ImageModalCloseButton = styled.button`
  position: absolute;
  top: 2rem;
  right: 2rem;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  font-size: 1.5rem;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
  }
`;

const ImageModalMainImage = styled.div<{ $imageUrl?: string }>`
  width: 80%;
  max-width: 800px;
  height: 60vh;
  background: ${props => props.$imageUrl ? `url(${props.$imageUrl})` : '#f3f4f6'};
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 1.5rem;
  font-weight: 600;
  position: relative;
  overflow: hidden;
  margin-bottom: 8rem; /* 썸네일 공간 확보 */
`;

const ImageModalThumbnails = styled.div`
  display: flex;
  gap: 1rem;
  max-width: 60%;
  overflow-x: auto;
  padding: 1rem 0;
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 1rem;
  z-index: 1001;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
  }
`;

const ImageModalThumbnail = styled.div<{ $active?: boolean; $imageUrl?: string }>`
  width: 120px;
  height: 80px;
  background: ${props => props.$imageUrl ? `url(${props.$imageUrl})` : '#f3f4f6'};
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid ${props => props.$active ? '#3b82f6' : 'transparent'};
  flex-shrink: 0;
  
  &:hover {
    transform: scale(1.05);
    border-color: #3b82f6;
  }
`;

// 구글 맵 훅
function useGoogleMaps(apiKey?: string) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!apiKey) return;
    if (window.google && (window as any).google.maps) {
      setLoaded(true);
      return;
    }
    const id = "gmaps-sdk";
    if (document.getElementById(id)) return;
    const s = document.createElement("script");
    s.id = id;
    s.async = true;
    s.defer = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&loading=async&v=weekly&libraries=geometry,places`;
    s.onload = () => setLoaded(true);
    s.onerror = () => setLoaded(false);
    document.head.appendChild(s);
  }, [apiKey]);
  return loaded;
}

// DB 스키마에 맞춘 타입 정의
interface BusinessFeature {
  id: number;
  icon: string;
  text: string;
}

interface BusinessContact {
  phone: string;
  email: string;
  address: string;
  website?: string;
}

interface BusinessReview {
  id: number;
  name: string;
  date: string;
  rating: number;
  text: string;
  text_ko?: string;
  text_en?: string;
  text_zh?: string;
  text_ja?: string;
  text_es?: string;
}

interface Business {
  id: string; // UUID string
  title: string;
  title_ko?: string;
  title_en?: string;
  title_zh?: string;
  title_ja?: string;
  title_es?: string;
  subtitle: string;
  subtitle_ko?: string;
  subtitle_en?: string;
  subtitle_zh?: string;
  subtitle_ja?: string;
  subtitle_es?: string;
  description: string;
  description_ko?: string;
  description_en?: string;
  description_zh?: string;
  description_ja?: string;
  description_es?: string;
  main_image_url?: string;
  gallery_images?: string[];
  icon?: string;
  features: BusinessFeature[];
  base_price: number;
  price_description: string;
  currency: string;
  rating: number;
  review_count: number;
  contact: BusinessContact;
  business_hours: string;
  business_hours_ko?: string;
  business_hours_en?: string;
  business_hours_zh?: string;
  business_hours_ja?: string;
  business_hours_es?: string;
  reviews: BusinessReview[];
  created_at: string;
  updated_at: string;
}

// Component for formatting description with proper headings and line breaks
const FormattedDescription = ({ description }: { description: string }) => {
  const formatText = (text: string) => {
    // Split by sections and format with proper headings
    const sections = text.split(/(?=🔮|⭐|💡|🏆)/);
    
    return sections.map((section, index) => {
      if (!section.trim()) return null;
      
      // Handle emoji headings
      const emojiHeadingRegex = /(🔮|⭐|💡|🏆)\s*\*\*([^*]+)\*\*/;
      const match = section.match(emojiHeadingRegex);
      
      if (match) {
        const [fullMatch, emoji, heading] = match;
        const content = section.replace(fullMatch, '').trim();
        
        return (
          <div key={index} style={{ marginBottom: '2rem' }}>
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '700', 
              color: '#1f2937', 
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{ fontSize: '1.5rem' }}>{emoji}</span>
              {heading}
            </h3>
            <div style={{ 
              color: '#374151', 
              lineHeight: '1.7',
              fontSize: '16px'
            }}>
              {formatContent(content)}
            </div>
          </div>
        );
      } else {
        // Regular content without emoji heading
        return (
          <div key={index} style={{ 
            marginBottom: '1.5rem',
            color: '#374151', 
            lineHeight: '1.7',
            fontSize: '16px'
          }}>
            {formatContent(section)}
          </div>
        );
      }
    });
  };
  
  const formatContent = (content: string) => {
    // Handle numbered lists
    if (content.includes('1.') || content.includes('2.')) {
      const lines = content.split('\n').filter(line => line.trim());
      return (
        <ol style={{ paddingLeft: '1.5rem', margin: '0.5rem 0' }}>
          {lines.map((line, i) => {
            const numberedMatch = line.match(/^\d+\.\s*\*\*([^*]+)\*\*:\s*(.+)/);
            if (numberedMatch) {
              const [, title, description] = numberedMatch;
              return (
                <li key={i} style={{ marginBottom: '0.75rem' }}>
                  <strong style={{ color: '#1f2937' }}>{title}</strong>: {description}
                </li>
              );
            }
            return line.trim() ? <li key={i} style={{ marginBottom: '0.5rem' }}>{line.trim()}</li> : null;
          })}
        </ol>
      );
    }
    
    // Handle bullet points
    const lines = content.split('\n').filter(line => line.trim());
    return lines.map((line, i) => {
      if (line.startsWith('-') || line.startsWith('•')) {
        return (
          <div key={i} style={{ 
            marginBottom: '0.5rem',
            paddingLeft: '1rem',
            position: 'relative'
          }}>
            <span style={{ 
              position: 'absolute', 
              left: '0', 
              color: '#6366f1',
              fontWeight: 'bold'
            }}>•</span>
            {line.replace(/^[-•]\s*/, '').trim()}
          </div>
        );
      }
      return line.trim() ? (
        <p key={i} style={{ marginBottom: '0.75rem' }}>
          {line.trim()}
        </p>
      ) : null;
    });
  };
  
  return <div>{formatText(description)}</div>;
};

// Mock data - 실제로는 Supabase DB에서 가져올 데이터
const mockBusinessData: Record<string, Business> = {
  "1": {
    id: "1",
    title: "천지신명깨비대감",
    title_ko: "천지신명깨비대감",
    title_en: "Cheonji Sinmyeong Ggaebi Daegam",
    title_zh: "天地神明盖比大感",
    title_ja: "天地神明ケビ大感",
    title_es: "Cheonji Sinmyeong Ggaebi Daegam",
    subtitle: "전통 사주명리학의 정수",
    subtitle_ko: "전통 사주명리학의 정수",
    subtitle_en: "The Essence of Traditional Saju Fortune Telling",
    subtitle_zh: "传统四柱命理学的精髓",
    subtitle_ja: "伝統四柱命理学の真髄",
    subtitle_es: "La Esencia de la Adivinación Tradicional Saju",
    description: "조상 대대로 내려온 전통 사주명리학을 바탕으로 정확하고 깊이 있는 운세 분석을 제공합니다. 30년 이상의 경력을 가진 전문 명리사가 직접 상담하여 인생의 중요한 순간을 함께 합니다.\n\n🔮 **전통 사주명리학**\n정통 사주학 이론을 바탕으로 사주팔자, 십이운성, 십이신살 등을 종합적으로 분석하여 정확한 운세를 알려드립니다.\n\n⭐ **상세한 운세 해석**\n1. **사주팔자 분석**: 년월일시 사주를 통한 타고난 성향과 운명\n2. **대운 분석**: 10년 단위로 변화하는 운세 흐름\n3. **세운 분석**: 올해와 내년의 운세 변화\n4. **궁합 분석**: 배우자, 가족, 직장 동료와의 궁합\n5. **직업운 분석**: 적성에 맞는 직업과 사업운\n\n💡 **개인 맞춤 상담**\n고객 한 분 한 분의 상황을 깊이 있게 들어보고, 실질적이고 구체적인 조언을 제공합니다.",
    description_ko: "조상 대대로 내려온 전통 사주명리학을 바탕으로 정확하고 깊이 있는 운세 분석을 제공합니다. 30년 이상의 경력을 가진 전문 명리사가 직접 상담하여 인생의 중요한 순간을 함께 합니다.\n\n🔮 **전통 사주명리학**\n정통 사주학 이론을 바탕으로 사주팔자, 십이운성, 십이신살 등을 종합적으로 분석하여 정확한 운세를 알려드립니다.\n\n⭐ **상세한 운세 해석**\n1. **사주팔자 분석**: 년월일시 사주를 통한 타고난 성향과 운명\n2. **대운 분석**: 10년 단위로 변화하는 운세 흐름\n3. **세운 분석**: 올해와 내년의 운세 변화\n4. **궁합 분석**: 배우자, 가족, 직장 동료와의 궁합\n5. **직업운 분석**: 적성에 맞는 직업과 사업운\n\n💡 **개인 맞춤 상담**\n고객 한 분 한 분의 상황을 깊이 있게 들어보고, 실질적이고 구체적인 조언을 제공합니다.",
    description_en: "We provide accurate and in-depth fortune analysis based on traditional Saju fortune telling passed down through generations. A professional fortune teller with over 30 years of experience personally consults with you to guide you through life's important moments.\n\n🔮 **Traditional Saju Fortune Telling**\nBased on authentic Saju theory, we comprehensively analyze your birth chart (Saju Palja), twelve fortunes, and twelve gods to provide accurate fortune readings.\n\n⭐ **Detailed Fortune Interpretation**\n1. **Birth Chart Analysis**: Understanding your innate tendencies and destiny through year, month, day, and hour\n2. **Major Fortune Analysis**: Fortune trends that change every 10 years\n3. **Annual Fortune Analysis**: This year's and next year's fortune changes\n4. **Compatibility Analysis**: Compatibility with spouse, family, and colleagues\n5. **Career Fortune Analysis**: Suitable careers and business opportunities\n\n💡 **Personalized Consultation**\nWe listen deeply to each client's situation and provide practical, specific advice.",
    description_zh: "我们基于世代相传的传统四柱命理学，提供准确深入的运势分析。拥有30年以上经验的专业命理师亲自为您咨询，陪伴您度过人生的重要时刻。\n\n🔮 **传统四柱命理学**\n基于正统四柱学理论，综合分析四柱八字、十二运星、十二神煞等，为您提供准确的运势解读。\n\n⭐ **详细运势解读**\n1. **四柱八字分析**：通过年月日时四柱了解天生倾向与命运\n2. **大运分析**：每10年变化的运势趋势\n3. **岁运分析**：今年和明年的运势变化\n4. **合婚分析**：与配偶、家人、同事的合婚\n5. **职业运分析**：适合的职业和事业运\n\n💡 **个人定制咨询**\n深入了解每位客户的情况，提供实用具体的建议。",
    description_ja: "先祖代々伝わる伝統的な四柱命理学に基づき、正確で深い運勢分析を提供します。30年以上の経験を持つ専門の命理師が直接相談し、人生の重要な瞬間を共にします。\n\n🔮 **伝統四柱命理学**\n正統な四柱学理論に基づき、四柱八字、十二運星、十二神殺などを総合的に分析し、正確な運勢をお伝えします。\n\n⭐ **詳細な運勢解釈**\n1. **四柱八字分析**：年月日時の四柱を通じた生まれ持った傾向と運命\n2. **大運分析**：10年単位で変化する運勢の流れ\n3. **歳運分析**：今年と来年の運勢変化\n4. **相性分析**：配偶者、家族、職場の同僚との相性\n5. **職業運分析**：適性に合った職業と事業運\n\n💡 **個人カスタマイズ相談**\nお客様一人ひとりの状況を深く聞き取り、実践的で具体的なアドバイスを提供します。",
    description_es: "Proporcionamos análisis de fortuna precisos y profundos basados en la adivinación tradicional Saju transmitida de generación en generación. Un adivino profesional con más de 30 años de experiencia consulta personalmente contigo para guiarte en los momentos importantes de la vida.\n\n🔮 **Adivinación Tradicional Saju**\nBasado en la teoría auténtica de Saju, analizamos integralmente tu carta natal (Saju Palja), doce fortunas y doce dioses para proporcionar lecturas precisas de la fortuna.\n\n⭐ **Interpretación Detallada de la Fortuna**\n1. **Análisis de la Carta Natal**: Comprensión de tus tendencias innatas y destino a través del año, mes, día y hora\n2. **Análisis de la Fortuna Mayor**: Tendencias de fortuna que cambian cada 10 años\n3. **Análisis de la Fortuna Anual**: Cambios de fortuna de este año y el próximo\n4. **Análisis de Compatibilidad**: Compatibilidad con cónyuge, familia y colegas\n5. **Análisis de la Fortuna Profesional**: Carreras adecuadas y oportunidades de negocio\n\n💡 **Consulta Personalizada**\nEscuchamos profundamente la situación de cada cliente y proporcionamos consejos prácticos y específicos.",
    main_image_url: "/images/main_photo.png",
    gallery_images: [
      "/images/main_photo.png",
      "/images/sub_photo1.jpg",
      "/images/sub_photo2.jpg",
      "/images/1651732113097.jpg",
      "/images/1651734489956.jpg"
    ],
    icon: "🔮",
    features: [
      { id: 1, icon: "📜", text: "30년 경력 전문 명리사" },
      { id: 2, icon: "🔮", text: "전통 사주명리학 기반" },
      { id: 3, icon: "⭐", text: "상세한 운세 해석" },
      { id: 4, icon: "💬", text: "1:1 개인 맞춤 상담" },
      { id: 5, icon: "📋", text: "궁합 및 직업운 분석" }
    ],
    base_price: 50000,
    price_description: "1회 상담 기준 (약 1시간)",
    currency: "KRW",
    rating: 4.9,
    review_count: 234,
    business_hours: "평일 10:00 - 22:00, 주말 09:00 - 21:00",
    business_hours_ko: "평일 10:00 - 22:00, 주말 09:00 - 21:00",
    business_hours_en: "Weekdays 10:00 - 22:00, Weekends 09:00 - 21:00",
    business_hours_zh: "平日 10:00 - 22:00, 周末 09:00 - 21:00",
    business_hours_ja: "平日 10:00 - 22:00, 週末 09:00 - 21:00",
    business_hours_es: "Días laborables 10:00 - 22:00, Fines de semana 09:00 - 21:00",
    contact: {
      phone: "02-1234-5678",
      email: "info@cheonjisajoo.com",
      address: "서울특별시 강남구 역삼동 123-45",
      website: "https://www.cheonjisajoo.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.15",
        rating: 5,
        text: "30년 경력 명리사분께서 정말 상세하게 설명해주셨어요. 제 사주를 보시고 예상치 못한 부분까지 정확하게 맞춰주셔서 놀랐습니다. 추천합니다!",
        text_ko: "30년 경력 명리사분께서 정말 상세하게 설명해주셨어요. 제 사주를 보시고 예상치 못한 부분까지 정확하게 맞춰주셔서 놀랐습니다. 추천합니다!",
        text_en: "The fortune teller with 30 years of experience explained everything in great detail. I was amazed that they accurately predicted unexpected aspects of my life. Highly recommended!",
        text_zh: "拥有30年经验的命理师讲解得非常详细。他们准确预测了我生活中意想不到的方面，让我很惊讶。强烈推荐！",
        text_ja: "30年の経験を持つ命理師の方が本当に詳しく説明してくれました。私の四柱を見て、予想外の部分まで正確に当ててくれて驚きました。おすすめです！",
        text_es: "El adivino con 30 años de experiencia explicó todo con gran detalle. Me sorprendió que predijera con precisión aspectos inesperados de mi vida. ¡Muy recomendado!"
      },
      {
        id: 2,
        name: "이○○",
        date: "2024.01.10",
        rating: 5,
        text: "친구 추천으로 방문했는데 정말 만족스러웠어요. 전통 사주학 기반으로 깊이 있게 분석해주셔서 신뢰가 갑니다. 다음에도 꼭 다시 올 예정입니다.",
        text_ko: "친구 추천으로 방문했는데 정말 만족스러웠어요. 전통 사주학 기반으로 깊이 있게 분석해주셔서 신뢰가 갑니다. 다음에도 꼭 다시 올 예정입니다.",
        text_en: "I visited based on a friend's recommendation and was really satisfied. The deep analysis based on traditional Saju fortune telling was trustworthy. I plan to visit again.",
        text_zh: "经朋友推荐来访，非常满意。基于传统四柱命理学的深入分析很值得信赖。我计划再次来访。",
        text_ja: "友人の推薦で訪れましたが、本当に満足しました。伝統的な四柱命理学に基づいた深い分析で信頼できます。次回も必ずまた来る予定です。",
        text_es: "Visité basándome en la recomendación de un amigo y quedé realmente satisfecho. El análisis profundo basado en la adivinación tradicional Saju fue confiable. Planeo visitar nuevamente."
      },
      {
        id: 3,
        name: "박○○",
        date: "2024.01.08",
        rating: 4,
        text: "가격 대비 정말 좋은 상담이었습니다. 명리사분이 친절하게 설명해주시고, 제가 궁금했던 부분들을 모두 답변해주셨어요.",
        text_ko: "가격 대비 정말 좋은 상담이었습니다. 명리사분이 친절하게 설명해주시고, 제가 궁금했던 부분들을 모두 답변해주셨어요.",
        text_en: "It was a really good consultation for the price. The fortune teller explained everything kindly and answered all my questions.",
        text_zh: "性价比很高的咨询。命理师亲切地解释并回答了我所有的问题。",
        text_ja: "価格の割に本当に良い相談でした。命理師の方が親切に説明してくれ、私が気になっていた部分をすべて答えてくれました。",
        text_es: "Fue una consulta realmente buena para el precio. El adivino explicó todo amablemente y respondió todas mis preguntas."
      },
      {
        id: 4,
        name: "최○○",
        date: "2024.01.05",
        rating: 5,
        text: "전문적이고 상세한 분석이 인상적이었습니다. 사주팔자부터 대운, 세운까지 꼼꼼하게 봐주셔서 정말 도움이 많이 되었어요. 추천합니다!",
        text_ko: "전문적이고 상세한 분석이 인상적이었습니다. 사주팔자부터 대운, 세운까지 꼼꼼하게 봐주셔서 정말 도움이 많이 되었어요. 추천합니다!",
        text_en: "The professional and detailed analysis was impressive. They carefully examined everything from my birth chart to major and annual fortunes, which was really helpful. I recommend it!",
        text_zh: "专业详细的分析令人印象深刻。他们仔细查看了从四柱八字到大运、岁运的所有内容，真的很有帮助。推荐！",
        text_ja: "専門的で詳細な分析が印象的でした。四柱八字から大運、歳運まで丁寧に見てくれて、本当に助かりました。おすすめです！",
        text_es: "El análisis profesional y detallado fue impresionante. Examinaron cuidadosamente todo, desde mi carta natal hasta las fortunas mayores y anuales, lo cual fue realmente útil. ¡Lo recomiendo!"
      },
      {
        id: 5,
        name: "정○○",
        date: "2024.01.03",
        rating: 4,
        text: "명리사분이 정말 정확하게 맞춰주셔서 놀랐어요. 제 성향과 과거 경험들을 정확하게 분석해주셨습니다. 다음에도 꼭 이용할 예정입니다."
      },
      {
        id: 6,
        name: "한○○",
        date: "2024.01.01",
        rating: 5,
        text: "친절한 상담과 정확한 분석으로 만족스러운 경험이었습니다. 특히 직업운과 사업운에 대한 조언이 정말 도움이 되었어요."
      },
      {
        id: 7,
        name: "오○○",
        date: "2023.12.28",
        rating: 4,
        text: "가격 대비 품질이 우수합니다. 전통 사주학을 바탕으로 한 깊이 있는 분석이 인상적이었어요. 주변 지인들에게도 추천했어요."
      },
      {
        id: 8,
        name: "윤○○",
        date: "2023.12.25",
        rating: 5,
        text: "명리사분께서 제 사주를 보시고 정말 정확하게 맞춰주셨어요. 특히 궁합 분석이 도움이 많이 되었습니다. 정말 추천합니다!"
      },
      {
        id: 9,
        name: "강○○",
        date: "2023.12.22",
        rating: 4,
        text: "상세한 설명과 친절한 상담이 좋았습니다. 제가 궁금했던 부분들을 모두 답변해주셔서 만족해요!"
      },
      {
        id: 10,
        name: "임○○",
        date: "2023.12.20",
        rating: 5,
        text: "정확한 분석과 실용적인 조언이 도움이 많이 되었습니다. 특히 올해와 내년 운세에 대한 설명이 정말 유용했어요."
      },
      {
        id: 11,
        name: "조○○",
        date: "2023.12.18",
        rating: 4,
        text: "전통 사주학 기반의 깊이 있는 분석이 인상적이었습니다. 명리사분이 정말 전문적으로 설명해주셔서 신뢰가 갑니다."
      },
      {
        id: 12,
        name: "신○○",
        date: "2023.12.15",
        rating: 5,
        text: "친절한 상담과 정확한 분석으로 만족스러운 경험이었습니다. 제 사주를 보시고 예상치 못한 부분까지 맞춰주셔서 놀랐어요."
      },
      {
        id: 13,
        name: "백○○",
        date: "2023.12.12",
        rating: 4,
        text: "가격 대비 품질이 우수합니다. 명리사분이 친절하게 설명해주시고, 실질적인 조언을 많이 해주셨어요. 추천합니다!"
      },
      {
        id: 14,
        name: "송○○",
        date: "2023.12.10",
        rating: 5,
        text: "상세한 사주 분석과 친절한 설명이 좋았습니다. 특히 대운과 세운에 대한 설명이 정말 도움이 되었어요. 만족해요!"
      },
      {
        id: 15,
        name: "허○○",
        date: "2023.12.08",
        rating: 4,
        text: "30년 경력의 전문 명리사분께서 정말 깊이 있게 분석해주셨어요. 전통 사주학의 정수를 느낄 수 있었습니다."
      },
      {
        id: 16,
        name: "노○○",
        date: "2023.12.05",
        rating: 5,
        text: "정말 만족스러운 서비스였습니다. 명리사분이 제 성향과 운세를 정확하게 분석해주셔서 정말 도움이 많이 되었어요. 추천합니다!"
      },
      {
        id: 17,
        name: "서○○",
        date: "2023.12.03",
        rating: 4,
        text: "사주 분석이 정확해서 놀랐어요. 특히 직업운과 사업운에 대한 조언이 정말 실용적이었습니다. 다음에도 이용할 예정입니다."
      },
      {
        id: 18,
        name: "권○○",
        date: "2023.12.01",
        rating: 5,
        text: "친절한 상담과 정확한 분석으로 만족스러운 경험이었습니다. 명리사분이 정말 전문적으로 설명해주셔서 신뢰가 갑니다."
      },
      {
        id: 19,
        name: "남○○",
        date: "2023.11.28",
        rating: 4,
        text: "전통 사주학 기반의 깊이 있는 분석이 인상적이었어요. 제가 궁금했던 부분들을 모두 답변해주셔서 만족합니다."
      },
      {
        id: 20,
        name: "도○○",
        date: "2023.11.25",
        rating: 5,
        text: "정말 만족스러운 서비스였습니다. 명리사분이 정확하게 맞춰주시고, 실질적인 조언을 많이 해주셨어요. 추천합니다!"
      },
      {
        id: 21,
        name: "라○○",
        date: "2023.11.22",
        rating: 4,
        text: "친절한 상담과 상세한 분석이 좋았습니다. 특히 궁합 분석이 도움이 많이 되었어요. 다음에도 이용할 예정입니다."
      },
      {
        id: 22,
        name: "마○○",
        date: "2023.11.20",
        rating: 5,
        text: "30년 경력의 전문 명리사분께서 정말 정확하게 분석해주셨어요. 전통 사주학의 깊이를 느낄 수 있었습니다."
      },
      {
        id: 23,
        name: "바○○",
        date: "2023.11.18",
        rating: 4,
        text: "상세한 설명과 친절한 상담이 좋았습니다. 제 사주를 보시고 예상치 못한 부분까지 맞춰주셔서 놀랐어요. 만족해요!"
      },
      {
        id: 24,
        name: "사○○",
        date: "2023.11.15",
        rating: 5,
        text: "정확한 분석과 실용적인 조언이 도움이 많이 되었습니다. 특히 올해와 내년 운세에 대한 설명이 정말 유용했어요."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-15T00:00:00Z"
  },
  "2": {
    id: "2",
    title: "청하신궁",
    title_ko: "청하신궁",
    title_en: "Cheongha Shingung",
    title_zh: "清和神宫",
    title_ja: "清和神宮",
    title_es: "Cheongha Shingung",
    subtitle: "정통 사주명리와 타로의 만남",
    subtitle_ko: "정통 사주명리와 타로의 만남",
    subtitle_en: "The Meeting of Traditional Saju and Tarot",
    subtitle_zh: "正统四柱命理与塔罗的相遇",
    subtitle_ja: "正統四柱命理とタロットの出会い",
    subtitle_es: "El Encuentro de Saju Tradicional y Tarot",
    description: "전통 사주명리학과 서양 타로 카드를 결합한 독특한 운세 상담을 제공합니다. 25년 경력의 전문 상담사가 동서양의 점술을 융합하여 더욱 정확하고 깊이 있는 운세를 알려드립니다.\n\n🔮 **통합 운세 분석**\n사주팔자와 타로 카드를 함께 활용하여 과거, 현재, 미래를 종합적으로 분석합니다.\n\n⭐ **다양한 상담 서비스**\n1. **사주 타로 통합 분석**: 전통 사주와 타로의 융합 해석\n2. **연애운 분석**: 타로로 보는 연인과의 관계\n3. **사업운 분석**: 사주로 보는 적성과 사업 기회\n4. **건강운 분석**: 생년월일로 보는 건강 관리\n5. **이사운 분석**: 좋은 날짜와 방향 선택\n\n💡 **개인 맞춤 상담**\n고객의 상황에 맞춰 사주와 타로 중 더 적합한 방법을 선택하여 상담합니다.",
    description_ko: "전통 사주명리학과 서양 타로 카드를 결합한 독특한 운세 상담을 제공합니다. 25년 경력의 전문 상담사가 동서양의 점술을 융합하여 더욱 정확하고 깊이 있는 운세를 알려드립니다.\n\n🔮 **통합 운세 분석**\n사주팔자와 타로 카드를 함께 활용하여 과거, 현재, 미래를 종합적으로 분석합니다.\n\n⭐ **다양한 상담 서비스**\n1. **사주 타로 통합 분석**: 전통 사주와 타로의 융합 해석\n2. **연애운 분석**: 타로로 보는 연인과의 관계\n3. **사업운 분석**: 사주로 보는 적성과 사업 기회\n4. **건강운 분석**: 생년월일로 보는 건강 관리\n5. **이사운 분석**: 좋은 날짜와 방향 선택\n\n💡 **개인 맞춤 상담**\n고객의 상황에 맞춰 사주와 타로 중 더 적합한 방법을 선택하여 상담합니다.",
    description_en: "We provide unique fortune consultations combining traditional Saju fortune telling with Western Tarot cards. A professional consultant with 25 years of experience fuses Eastern and Western divination to provide more accurate and in-depth fortune readings.\n\n🔮 **Integrated Fortune Analysis**\nWe comprehensively analyze the past, present, and future by utilizing both birth charts and Tarot cards together.\n\n⭐ **Various Consultation Services**\n1. **Saju-Tarot Integrated Analysis**: Fusion interpretation of traditional Saju and Tarot\n2. **Love Fortune Analysis**: Relationship with your partner through Tarot\n3. **Business Fortune Analysis**: Aptitude and business opportunities through Saju\n4. **Health Fortune Analysis**: Health management through birth date\n5. **Moving Fortune Analysis**: Choosing good dates and directions\n\n💡 **Personalized Consultation**\nWe select the more suitable method between Saju and Tarot according to each client's situation.",
    description_zh: "我们提供结合传统四柱命理学与西方塔罗牌的独特运势咨询。拥有25年经验的专业咨询师融合东西方占卜术，为您提供更准确深入的运势解读。\n\n🔮 **综合运势分析**\n结合四柱八字与塔罗牌，综合分析过去、现在和未来。\n\n⭐ **多种咨询服务**\n1. **四柱塔罗综合分析**：传统四柱与塔罗的融合解读\n2. **恋爱运分析**：通过塔罗看与恋人的关系\n3. **事业运分析**：通过四柱看适性与事业机会\n4. **健康运分析**：通过出生年月日看健康管理\n5. **搬家运分析**：选择好日期和方向\n\n💡 **个人定制咨询**\n根据客户情况，选择四柱或塔罗中更合适的方法进行咨询。",
    description_ja: "伝統的な四柱命理学と西洋のタロットカードを組み合わせた独特な運勢相談を提供します。25年の経験を持つ専門の相談士が東西の占術を融合し、より正確で深い運勢をお伝えします。\n\n🔮 **統合運勢分析**\n四柱八字とタロットカードを一緒に活用し、過去、現在、未来を総合的に分析します。\n\n⭐ **様々な相談サービス**\n1. **四柱タロット統合分析**：伝統的な四柱とタロットの融合解釈\n2. **恋愛運分析**：タロットで見る恋人との関係\n3. **事業運分析**：四柱で見る適性と事業の機会\n4. **健康運分析**：生年月日で見る健康管理\n5. **引越し運分析**：良い日付と方向の選択\n\n💡 **個人カスタマイズ相談**\nお客様の状況に合わせて、四柱とタロットのうちより適切な方法を選択して相談します。",
    description_es: "Proporcionamos consultas de fortuna únicas que combinan la adivinación tradicional Saju con cartas de Tarot occidentales. Un consultor profesional con 25 años de experiencia fusiona la adivinación oriental y occidental para proporcionar lecturas de fortuna más precisas y profundas.\n\n🔮 **Análisis Integral de la Fortuna**\nAnalizamos integralmente el pasado, presente y futuro utilizando juntos las cartas natales y las cartas de Tarot.\n\n⭐ **Varios Servicios de Consulta**\n1. **Análisis Integrado Saju-Tarot**: Interpretación de fusión de Saju tradicional y Tarot\n2. **Análisis de Fortuna Amorosa**: Relación con tu pareja a través del Tarot\n3. **Análisis de Fortuna Empresarial**: Aptitud y oportunidades de negocio a través de Saju\n4. **Análisis de Fortuna de Salud**: Gestión de la salud a través de la fecha de nacimiento\n5. **Análisis de Fortuna de Mudanza**: Elección de buenas fechas y direcciones\n\n💡 **Consulta Personalizada**\nSeleccionamos el método más adecuado entre Saju y Tarot según la situación de cada cliente.",
    main_image_url: "/images/1651732113097.jpg",
    gallery_images: [
      "/images/1651732113097.jpg",
      "/images/1651734489956.jpg",
      "/images/8rPK21688101602.jpg",
      "/images/A6knw1705443007.jpg",
      "/images/images.png"
    ],
    icon: "🔮",
    features: [
      { id: 1, icon: "🎴", text: "사주와 타로 통합 분석" },
      { id: 2, icon: "🔮", text: "25년 경력 전문 상담사" },
      { id: 3, icon: "⭐", text: "동서양 점술 융합" },
      { id: 4, icon: "💬", text: "1:1 개인 맞춤 상담" },
      { id: 5, icon: "📋", text: "연애운 및 사업운 분석" }
    ],
    base_price: 45000,
    price_description: "1회 상담 기준 (약 1시간)",
    currency: "KRW",
    rating: 4.8,
    review_count: 189,
    business_hours: "평일 11:00 - 21:00, 주말 10:00 - 20:00",
    business_hours_ko: "평일 11:00 - 21:00, 주말 10:00 - 20:00",
    business_hours_en: "Weekdays 11:00 - 21:00, Weekends 10:00 - 20:00",
    business_hours_zh: "平日 11:00 - 21:00, 周末 10:00 - 20:00",
    business_hours_ja: "平日 11:00 - 21:00, 週末 10:00 - 20:00",
    business_hours_es: "Días laborables 11:00 - 21:00, Fines de semana 10:00 - 20:00",
    contact: {
      phone: "02-2345-6789",
      email: "info@cheonghasingung.com",
      address: "서울특별시 서초구 서초동 456-78",
      website: "https://www.cheonghasingung.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.14",
        rating: 5,
        text: "사주와 타로를 함께 봐주셔서 정말 신기했어요! 두 가지 방법으로 같은 결과가 나와서 더욱 신뢰가 갔습니다. 추천합니다!"
      },
      {
        id: 2,
        name: "이○○",
        date: "2024.01.09",
        rating: 5,
        text: "타로 카드로 연애운을 봐주셨는데 정말 정확했어요. 상담사분이 친절하게 설명해주셔서 만족스러웠습니다."
      },
      {
        id: 3,
        name: "박○○",
        date: "2024.01.07",
        rating: 4,
        text: "사주와 타로의 조합이 독특하고 좋았어요. 특히 사업운에 대한 조언이 도움이 많이 되었습니다."
      },
      {
        id: 4,
        name: "최○○",
        date: "2024.01.04",
        rating: 5,
        text: "동서양 점술을 융합한 상담이 정말 인상적이었어요. 두 가지 관점에서 분석해주셔서 더욱 정확했습니다."
      },
      {
        id: 5,
        name: "정○○",
        date: "2024.01.02",
        rating: 4,
        text: "상담사분이 정말 전문적으로 설명해주셨어요. 다음에도 이용할 예정입니다."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-14T00:00:00Z"
  },
  "3": {
    id: "3",
    title: "명리학당",
    title_ko: "명리학당",
    title_en: "Myeongri Hakdang",
    title_zh: "命理学堂",
    title_ja: "命理学堂",
    title_es: "Myeongri Hakdang",
    subtitle: "전문 명리사 양성과 운세 상담",
    subtitle_ko: "전문 명리사 양성과 운세 상담",
    subtitle_en: "Professional Fortune Teller Training and Consultation",
    subtitle_zh: "专业命理师培养与运势咨询",
    subtitle_ja: "専門命理師育成と運勢相談",
    subtitle_es: "Formación de Adivinos Profesionales y Consulta",
    description: "전통 명리학을 체계적으로 교육하고 운세 상담을 제공하는 전문 기관입니다. 40년 이상의 경력을 가진 원장이 직접 상담하며, 명리학을 배우고 싶은 분들을 위한 교육 프로그램도 운영합니다.\n\n🔮 **전문 명리학 교육**\n사주명리학의 기초부터 고급까지 체계적으로 배울 수 있는 교육 과정을 제공합니다.\n\n⭐ **운세 상담 서비스**\n1. **사주팔자 상세 분석**: 정확한 생년월일시를 통한 운명 해석\n2. **대운 세운 분석**: 10년 주기와 연간 운세 변화\n3. **궁합 분석**: 배우자, 가족, 직장 동료와의 궁합도\n4. **작명 개명**: 좋은 이름 짓기와 개명 상담\n5. **택일**: 결혼, 이사, 개업 등 좋은 날짜 선택\n\n💡 **체계적인 교육**\n명리학을 제대로 배우고 싶은 분들을 위한 단계별 교육 프로그램을 운영합니다.",
    description_ko: "전통 명리학을 체계적으로 교육하고 운세 상담을 제공하는 전문 기관입니다. 40년 이상의 경력을 가진 원장이 직접 상담하며, 명리학을 배우고 싶은 분들을 위한 교육 프로그램도 운영합니다.\n\n🔮 **전문 명리학 교육**\n사주명리학의 기초부터 고급까지 체계적으로 배울 수 있는 교육 과정을 제공합니다.\n\n⭐ **운세 상담 서비스**\n1. **사주팔자 상세 분석**: 정확한 생년월일시를 통한 운명 해석\n2. **대운 세운 분석**: 10년 주기와 연간 운세 변화\n3. **궁합 분석**: 배우자, 가족, 직장 동료와의 궁합도\n4. **작명 개명**: 좋은 이름 짓기와 개명 상담\n5. **택일**: 결혼, 이사, 개업 등 좋은 날짜 선택\n\n💡 **체계적인 교육**\n명리학을 제대로 배우고 싶은 분들을 위한 단계별 교육 프로그램을 운영합니다.",
    description_en: "A professional institution that systematically educates traditional fortune telling and provides fortune consultations. The director with over 40 years of experience personally consults, and also operates educational programs for those who want to learn fortune telling.\n\n🔮 **Professional Fortune Telling Education**\nWe provide systematic educational courses from basics to advanced levels of Saju fortune telling.\n\n⭐ **Fortune Consultation Services**\n1. **Detailed Birth Chart Analysis**: Destiny interpretation through accurate birth date and time\n2. **Major and Annual Fortune Analysis**: 10-year cycles and annual fortune changes\n3. **Compatibility Analysis**: Compatibility with spouse, family, and colleagues\n4. **Naming Consultation**: Choosing good names and name change consultation\n5. **Date Selection**: Choosing good dates for marriage, moving, opening business, etc.\n\n💡 **Systematic Education**\nWe operate step-by-step educational programs for those who want to properly learn fortune telling.",
    description_zh: "系统教授传统命理学并提供运势咨询的专业机构。拥有40年以上经验的院长亲自咨询，同时运营面向想学习命理学人士的教育项目。\n\n🔮 **专业命理学教育**\n提供从基础到高级的系统性四柱命理学教育课程。\n\n⭐ **运势咨询服务**\n1. **四柱八字详细分析**：通过准确的出生年月日时解读命运\n2. **大运岁运分析**：10年周期与年度运势变化\n3. **合婚分析**：与配偶、家人、同事的合婚度\n4. **起名改名**：起好名字与改名咨询\n5. **择日**：选择结婚、搬家、开业等好日期\n\n💡 **系统性教育**\n运营面向想认真学习命理学人士的分阶段教育项目。",
    description_ja: "伝統的な命理学を体系的に教育し、運勢相談を提供する専門機関です。40年以上の経験を持つ院長が直接相談し、命理学を学びたい方のための教育プログラムも運営しています。\n\n🔮 **専門命理学教育**\n四柱命理学の基礎から上級まで体系的に学べる教育課程を提供します。\n\n⭐ **運勢相談サービス**\n1. **四柱八字詳細分析**：正確な生年月日時を通じた運命解釈\n2. **大運歳運分析**：10年周期と年間運勢変化\n3. **相性分析**：配偶者、家族、職場の同僚との相性度\n4. **命名改名**：良い名前付けと改名相談\n5. **擇日**：結婚、引越し、開業などの良い日付選択\n\n💡 **体系的教育**\n命理学をきちんと学びたい方のための段階別教育プログラムを運営します。",
    description_es: "Una institución profesional que educa sistemáticamente la adivinación tradicional y proporciona consultas de fortuna. El director con más de 40 años de experiencia consulta personalmente y también opera programas educativos para aquellos que quieren aprender adivinación.\n\n🔮 **Educación Profesional en Adivinación**\nProporcionamos cursos educativos sistemáticos desde lo básico hasta niveles avanzados de adivinación Saju.\n\n⭐ **Servicios de Consulta de Fortuna**\n1. **Análisis Detallado de la Carta Natal**: Interpretación del destino a través de fecha y hora de nacimiento precisas\n2. **Análisis de Fortuna Mayor y Anual**: Ciclos de 10 años y cambios de fortuna anuales\n3. **Análisis de Compatibilidad**: Compatibilidad con cónyuge, familia y colegas\n4. **Consulta de Nombres**: Elegir buenos nombres y consulta de cambio de nombre\n5. **Selección de Fechas**: Elegir buenas fechas para matrimonio, mudanza, apertura de negocio, etc.\n\n💡 **Educación Sistemática**\nOperamos programas educativos paso a paso para aquellos que quieren aprender adivinación adecuadamente.",
    main_image_url: "/images/8rPK21688101602.jpg",
    gallery_images: [
      "/images/8rPK21688101602.jpg",
      "/images/A6knw1705443007.jpg",
      "/images/images-1.png",
      "/images/images.jpeg",
      "/images/main_photo.png"
    ],
    icon: "📚",
    features: [
      { id: 1, icon: "👨‍🏫", text: "40년 경력 원장 직접 상담" },
      { id: 2, icon: "📚", text: "명리학 교육 프로그램" },
      { id: 3, icon: "🔮", text: "전통 사주명리학 기반" },
      { id: 4, icon: "💬", text: "작명 및 택일 상담" },
      { id: 5, icon: "📋", text: "체계적인 운세 분석" }
    ],
    base_price: 60000,
    price_description: "1회 상담 기준 (약 1시간 30분)",
    currency: "KRW",
    rating: 4.9,
    review_count: 312,
    business_hours: "평일 09:00 - 20:00, 주말 10:00 - 18:00",
    business_hours_ko: "평일 09:00 - 20:00, 주말 10:00 - 18:00",
    business_hours_en: "Weekdays 09:00 - 20:00, Weekends 10:00 - 18:00",
    business_hours_zh: "平日 09:00 - 20:00, 周末 10:00 - 18:00",
    business_hours_ja: "平日 09:00 - 20:00, 週末 10:00 - 18:00",
    business_hours_es: "Días laborables 09:00 - 20:00, Fines de semana 10:00 - 18:00",
    contact: {
      phone: "02-3456-7890",
      email: "info@myeongrihakdang.com",
      address: "서울특별시 종로구 인사동 789-12",
      website: "https://www.myeongrihakdang.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.13",
        rating: 5,
        text: "원장님께서 직접 상담해주셔서 정말 전문적이었어요. 명리학을 배우고 싶은 분들에게도 추천합니다!"
      },
      {
        id: 2,
        name: "이○○",
        date: "2024.01.08",
        rating: 5,
        text: "40년 경력의 원장님이 정말 상세하게 설명해주셨어요. 작명 상담도 받았는데 만족스러웠습니다."
      },
      {
        id: 3,
        name: "박○○",
        date: "2024.01.06",
        rating: 4,
        text: "체계적인 교육 프로그램이 있어서 좋았어요. 명리학을 제대로 배우고 싶은 분들에게 추천합니다."
      },
      {
        id: 4,
        name: "최○○",
        date: "2024.01.03",
        rating: 5,
        text: "원장님의 전문적인 상담이 정말 도움이 되었어요. 특히 택일 상담이 유용했습니다."
      },
      {
        id: 5,
        name: "정○○",
        date: "2024.01.01",
        rating: 4,
        text: "전통 명리학을 체계적으로 배울 수 있어서 좋았습니다. 다음에도 이용할 예정입니다."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-13T00:00:00Z"
  },
  "4": {
    id: "4",
    title: "운명의 궁전",
    title_ko: "운명의 궁전",
    title_en: "Palace of Destiny",
    title_zh: "命运宫殿",
    title_ja: "運命の宮殿",
    title_es: "Palacio del Destino",
    subtitle: "정확한 사주 분석과 운세 상담",
    subtitle_ko: "정확한 사주 분석과 운세 상담",
    subtitle_en: "Accurate Saju Analysis and Fortune Consultation",
    subtitle_zh: "准确的四柱分析与运势咨询",
    subtitle_ja: "正確な四柱分析と運勢相談",
    subtitle_es: "Análisis Preciso de Saju y Consulta de Fortuna",
    description: "정확하고 신뢰할 수 있는 사주 분석을 제공하는 전문 상담소입니다. 20년 이상의 경력을 가진 명리사가 고객의 운명을 정확하게 읽어드립니다.\n\n🔮 **정확한 사주 분석**\n생년월일시를 바탕으로 정확한 사주팔자를 분석하여 운명을 해석합니다.\n\n⭐ **다양한 운세 상담**\n1. **사주팔자 분석**: 타고난 성향과 운명 파악\n2. **대운 세운 분석**: 시간에 따른 운세 변화\n3. **궁합 분석**: 인간관계와 인연 분석\n4. **직업운 분석**: 적성에 맞는 직업 찾기\n5. **건강운 분석**: 건강 관리와 주의사항\n\n💡 **신뢰할 수 있는 상담**\n고객의 개인정보를 철저히 보호하며, 정확하고 실용적인 조언을 제공합니다.",
    description_ko: "정확하고 신뢰할 수 있는 사주 분석을 제공하는 전문 상담소입니다. 20년 이상의 경력을 가진 명리사가 고객의 운명을 정확하게 읽어드립니다.\n\n🔮 **정확한 사주 분석**\n생년월일시를 바탕으로 정확한 사주팔자를 분석하여 운명을 해석합니다.\n\n⭐ **다양한 운세 상담**\n1. **사주팔자 분석**: 타고난 성향과 운명 파악\n2. **대운 세운 분석**: 시간에 따른 운세 변화\n3. **궁합 분석**: 인간관계와 인연 분석\n4. **직업운 분석**: 적성에 맞는 직업 찾기\n5. **건강운 분석**: 건강 관리와 주의사항\n\n💡 **신뢰할 수 있는 상담**\n고객의 개인정보를 철저히 보호하며, 정확하고 실용적인 조언을 제공합니다.",
    description_en: "A professional consultation center providing accurate and reliable Saju analysis. A fortune teller with over 20 years of experience accurately reads your destiny.\n\n🔮 **Accurate Saju Analysis**\nWe analyze accurate birth charts based on your birth date and time to interpret your destiny.\n\n⭐ **Various Fortune Consultations**\n1. **Birth Chart Analysis**: Understanding innate tendencies and destiny\n2. **Major and Annual Fortune Analysis**: Fortune changes over time\n3. **Compatibility Analysis**: Relationship and fate analysis\n4. **Career Fortune Analysis**: Finding suitable careers\n5. **Health Fortune Analysis**: Health management and precautions\n\n💡 **Trustworthy Consultation**\nWe thoroughly protect customer privacy and provide accurate, practical advice.",
    description_zh: "提供准确可靠四柱分析的专业咨询所。拥有20年以上经验的命理师准确解读您的命运。\n\n🔮 **准确的四柱分析**\n基于出生年月日时分析准确的四柱八字，解读命运。\n\n⭐ **多种运势咨询**\n1. **四柱八字分析**：了解天生倾向与命运\n2. **大运岁运分析**：随时间变化的运势\n3. **合婚分析**：人际关系与缘分分析\n4. **职业运分析**：寻找适合的职业\n5. **健康运分析**：健康管理与注意事项\n\n💡 **值得信赖的咨询**\n严格保护客户隐私，提供准确实用的建议。",
    description_ja: "正確で信頼できる四柱分析を提供する専門相談所です。20年以上の経験を持つ命理師がお客様の運命を正確に読み取ります。\n\n🔮 **正確な四柱分析**\n生年月日時を基に正確な四柱八字を分析し、運命を解釈します。\n\n⭐ **様々な運勢相談**\n1. **四柱八字分析**：生まれ持った傾向と運命の把握\n2. **大運歳運分析**：時間による運勢の変化\n3. **相性分析**：人間関係と縁の分析\n4. **職業運分析**：適性に合った職業探し\n5. **健康運分析**：健康管理と注意事項\n\n💡 **信頼できる相談**\nお客様の個人情報を徹底的に保護し、正確で実用的なアドバイスを提供します。",
    description_es: "Un centro de consulta profesional que proporciona análisis de Saju precisos y confiables. Un adivino con más de 20 años de experiencia lee con precisión tu destino.\n\n🔮 **Análisis Preciso de Saju**\nAnalizamos cartas natales precisas basadas en tu fecha y hora de nacimiento para interpretar tu destino.\n\n⭐ **Varias Consultas de Fortuna**\n1. **Análisis de la Carta Natal**: Comprensión de tendencias innatas y destino\n2. **Análisis de Fortuna Mayor y Anual**: Cambios de fortuna con el tiempo\n3. **Análisis de Compatibilidad**: Análisis de relaciones y destino\n4. **Análisis de Fortuna Profesional**: Encontrar carreras adecuadas\n5. **Análisis de Fortuna de Salud**: Gestión de la salud y precauciones\n\n💡 **Consulta Confiable**\nProtegemos exhaustivamente la privacidad del cliente y proporcionamos consejos precisos y prácticos.",
    main_image_url: "/images/A6knw1705443007.jpg",
    gallery_images: [
      "/images/A6knw1705443007.jpg",
      "/images/1651734489956.jpg",
      "/images/images-1.png",
      "/images/images.jpeg",
      "/images/sub_photo1.jpg"
    ],
    icon: "🏛️",
    features: [
      { id: 1, icon: "📜", text: "20년 경력 전문 명리사" },
      { id: 2, icon: "🔮", text: "정확한 사주 분석" },
      { id: 3, icon: "⭐", text: "다양한 운세 상담" },
      { id: 4, icon: "💬", text: "1:1 개인 맞춤 상담" },
      { id: 5, icon: "🔒", text: "개인정보 보호" }
    ],
    base_price: 55000,
    price_description: "1회 상담 기준 (약 1시간)",
    currency: "KRW",
    rating: 4.7,
    review_count: 156,
    business_hours: "평일 10:00 - 21:00, 주말 09:00 - 20:00",
    business_hours_ko: "평일 10:00 - 21:00, 주말 09:00 - 20:00",
    business_hours_en: "Weekdays 10:00 - 21:00, Weekends 09:00 - 20:00",
    business_hours_zh: "平日 10:00 - 21:00, 周末 09:00 - 20:00",
    business_hours_ja: "平日 10:00 - 21:00, 週末 09:00 - 20:00",
    business_hours_es: "Días laborables 10:00 - 21:00, Fines de semana 09:00 - 20:00",
    contact: {
      phone: "02-4567-8901",
      email: "info@unmyeong.com",
      address: "서울특별시 마포구 홍대입구역 234-56",
      website: "https://www.unmyeong.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.12",
        rating: 5,
        text: "정확한 분석이 정말 인상적이었어요. 명리사분이 친절하게 설명해주셔서 만족스러웠습니다.",
        text_ko: "정확한 분석이 정말 인상적이었어요. 명리사분이 친절하게 설명해주셔서 만족스러웠습니다.",
        text_en: "The accurate analysis was really impressive. The fortune teller explained everything kindly, which was satisfying.",
        text_zh: "准确的分析令人印象深刻。命理师亲切地解释，很满意。",
        text_ja: "正確な分析が本当に印象的でした。命理師の方が親切に説明してくれて満足しました。",
        text_es: "El análisis preciso fue realmente impresionante. El adivino explicó todo amablemente, lo cual fue satisfactorio."
      },
      {
        id: 2,
        name: "이○○",
        date: "2024.01.07",
        rating: 4,
        text: "가격 대비 좋은 상담이었습니다. 다음에도 이용할 예정입니다."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-12T00:00:00Z"
  },
  "5": {
    id: "5",
    title: "태을신궁",
    title_ko: "태을신궁",
    title_en: "Taeul Shingung",
    title_zh: "太乙神宫",
    title_ja: "太乙神宮",
    title_es: "Taeul Shingung",
    subtitle: "전통 명리학 전문 상담소",
    subtitle_ko: "전통 명리학 전문 상담소",
    subtitle_en: "Traditional Fortune Telling Consultation",
    subtitle_zh: "传统命理学专业咨询所",
    subtitle_ja: "伝統命理学専門相談所",
    subtitle_es: "Consulta de Adivinación Tradicional",
    description: "태을신의 가호를 받는 전통 명리학 전문 상담소입니다. 35년 경력의 원장이 직접 상담하여 정확한 운세를 알려드립니다.\n\n🔮 **전통 명리학**\n조상 대대로 내려온 전통 명리학을 바탕으로 운세를 분석합니다.\n\n⭐ **전문 상담 서비스**\n1. **사주팔자 분석**: 정확한 생년월일시 분석\n2. **대운 세운 분석**: 운세의 흐름 파악\n3. **궁합 분석**: 인연과 인간관계\n4. **택일 상담**: 좋은 날짜 선택\n5. **작명 개명**: 좋은 이름 짓기\n\n💡 **태을신의 가호**\n태을신의 축복을 받는 상담으로 더욱 정확한 운세를 알려드립니다.",
    description_ko: "태을신의 가호를 받는 전통 명리학 전문 상담소입니다. 35년 경력의 원장이 직접 상담하여 정확한 운세를 알려드립니다.\n\n🔮 **전통 명리학**\n조상 대대로 내려온 전통 명리학을 바탕으로 운세를 분석합니다.\n\n⭐ **전문 상담 서비스**\n1. **사주팔자 분석**: 정확한 생년월일시 분석\n2. **대운 세운 분석**: 운세의 흐름 파악\n3. **궁합 분석**: 인연과 인간관계\n4. **택일 상담**: 좋은 날짜 선택\n5. **작명 개명**: 좋은 이름 짓기\n\n💡 **태을신의 가호**\n태을신의 축복을 받는 상담으로 더욱 정확한 운세를 알려드립니다.",
    description_en: "A traditional fortune telling consultation center blessed by Taeul God. The director with 35 years of experience personally consults to provide accurate fortune readings.\n\n🔮 **Traditional Fortune Telling**\nWe analyze fortune based on traditional fortune telling passed down through generations.\n\n⭐ **Professional Consultation Services**\n1. **Birth Chart Analysis**: Accurate analysis of birth date and time\n2. **Major and Annual Fortune Analysis**: Understanding fortune flow\n3. **Compatibility Analysis**: Fate and relationships\n4. **Date Selection Consultation**: Choosing good dates\n5. **Naming Consultation**: Choosing good names\n\n💡 **Blessing of Taeul God**\nWe provide more accurate fortune readings through consultations blessed by Taeul God.",
    description_zh: "受太乙神保佑的传统命理学专业咨询所。拥有35年经验的院长亲自咨询，为您提供准确的运势解读。\n\n🔮 **传统命理学**\n基于世代相传的传统命理学分析运势。\n\n⭐ **专业咨询服务**\n1. **四柱八字分析**：准确的出生年月日时分析\n2. **大运岁运分析**：把握运势流向\n3. **合婚分析**：缘分与人际关系\n4. **择日咨询**：选择好日期\n5. **起名改名**：起好名字\n\n💡 **太乙神的保佑**\n通过受太乙神祝福的咨询，为您提供更准确的运势解读。",
    description_ja: "太乙神の加護を受ける伝統命理学専門相談所です。35年の経験を持つ院長が直接相談し、正確な運勢をお伝えします。\n\n🔮 **伝統命理学**\n先祖代々伝わる伝統命理学に基づいて運勢を分析します。\n\n⭐ **専門相談サービス**\n1. **四柱八字分析**：正確な生年月日時分析\n2. **大運歳運分析**：運勢の流れの把握\n3. **相性分析**：縁と人間関係\n4. **擇日相談**：良い日付の選択\n5. **命名改名**：良い名前付け\n\n💡 **太乙神の加護**\n太乙神の祝福を受ける相談で、より正確な運勢をお伝えします。",
    description_es: "Un centro de consulta de adivinación tradicional bendecido por el Dios Taeul. El director con 35 años de experiencia consulta personalmente para proporcionar lecturas precisas de la fortuna.\n\n🔮 **Adivinación Tradicional**\nAnalizamos la fortuna basándonos en la adivinación tradicional transmitida de generación en generación.\n\n⭐ **Servicios de Consulta Profesional**\n1. **Análisis de la Carta Natal**: Análisis preciso de fecha y hora de nacimiento\n2. **Análisis de Fortuna Mayor y Anual**: Comprensión del flujo de la fortuna\n3. **Análisis de Compatibilidad**: Destino y relaciones\n4. **Consulta de Selección de Fechas**: Elegir buenas fechas\n5. **Consulta de Nombres**: Elegir buenos nombres\n\n💡 **Bendición del Dios Taeul**\nProporcionamos lecturas de fortuna más precisas a través de consultas bendecidas por el Dios Taeul.",
    main_image_url: "/images/1651734489956.jpg",
    gallery_images: [
      "/images/1651734489956.jpg",
      "/images/images.png",
      "/images/main_photo.png",
      "/images/sub_photo2.jpg",
      "/images/8rPK21688101602.jpg"
    ],
    icon: "⚡",
    features: [
      { id: 1, icon: "👨‍🏫", text: "35년 경력 원장 직접 상담" },
      { id: 2, icon: "🔮", text: "태을신의 가호" },
      { id: 3, icon: "⭐", text: "전통 명리학 기반" },
      { id: 4, icon: "💬", text: "택일 및 작명 상담" },
      { id: 5, icon: "📋", text: "정확한 운세 분석" }
    ],
    base_price: 48000,
    price_description: "1회 상담 기준 (약 1시간)",
    currency: "KRW",
    rating: 4.8,
    review_count: 201,
    business_hours: "평일 09:00 - 20:00, 주말 10:00 - 19:00",
    business_hours_ko: "평일 09:00 - 20:00, 주말 10:00 - 19:00",
    business_hours_en: "Weekdays 09:00 - 20:00, Weekends 10:00 - 19:00",
    business_hours_zh: "平日 09:00 - 20:00, 周末 10:00 - 19:00",
    business_hours_ja: "平日 09:00 - 20:00, 週末 10:00 - 19:00",
    business_hours_es: "Días laborables 09:00 - 20:00, Fines de semana 10:00 - 19:00",
    contact: {
      phone: "02-5678-9012",
      email: "info@taeul.com",
      address: "서울특별시 강동구 천호동 345-67",
      website: "https://www.taeul.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.11",
        rating: 5,
        text: "원장님께서 직접 상담해주셔서 정말 전문적이었어요. 태을신의 가호를 받는 느낌이 들었습니다.",
        text_ko: "원장님께서 직접 상담해주셔서 정말 전문적이었어요. 태을신의 가호를 받는 느낌이 들었습니다.",
        text_en: "The director personally consulted, which was really professional. I felt blessed by Taeul God.",
        text_zh: "院长亲自咨询，非常专业。感觉受到了太乙神的保佑。",
        text_ja: "院長が直接相談してくれて本当に専門的でした。太乙神の加護を受ける感じがしました。",
        text_es: "El director consultó personalmente, lo cual fue realmente profesional. Sentí la bendición del Dios Taeul."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-11T00:00:00Z"
  },
  "6": {
    id: "6",
    title: "천상명리원",
    title_ko: "천상명리원",
    title_en: "Cheonsang Myeongriwon",
    title_zh: "天象命理院",
    title_ja: "天象命理院",
    title_es: "Cheonsang Myeongriwon",
    subtitle: "하늘의 별자리로 보는 운세",
    subtitle_ko: "하늘의 별자리로 보는 운세",
    subtitle_en: "Fortune Reading Through Celestial Constellations",
    subtitle_zh: "通过天空星座看运势",
    subtitle_ja: "天の星座で見る運勢",
    subtitle_es: "Lectura de Fortuna a Través de Constelaciones Celestiales",
    description: "하늘의 별자리와 천체의 움직임을 바탕으로 운세를 분석하는 전문 기관입니다. 천문학과 명리학을 결합한 독특한 상담을 제공합니다.\n\n🔮 **천상명리학**\n별자리와 천체의 위치를 분석하여 운세를 읽습니다.\n\n⭐ **별자리 운세 분석**\n1. **생년별자리 분석**: 타고난 성향과 운명\n2. **현재 별자리 위치**: 현재 운세 파악\n3. **미래 별자리 예측**: 앞으로의 운세\n4. **연애운 별자리**: 연인과의 궁합\n5. **직업운 별자리**: 적성에 맞는 직업\n\n💡 **천체의 가호**\n하늘의 별들이 알려주는 운세로 더욱 정확한 상담을 받을 수 있습니다.",
    description_ko: "하늘의 별자리와 천체의 움직임을 바탕으로 운세를 분석하는 전문 기관입니다. 천문학과 명리학을 결합한 독특한 상담을 제공합니다.\n\n🔮 **천상명리학**\n별자리와 천체의 위치를 분석하여 운세를 읽습니다.\n\n⭐ **별자리 운세 분석**\n1. **생년별자리 분석**: 타고난 성향과 운명\n2. **현재 별자리 위치**: 현재 운세 파악\n3. **미래 별자리 예측**: 앞으로의 운세\n4. **연애운 별자리**: 연인과의 궁합\n5. **직업운 별자리**: 적성에 맞는 직업\n\n💡 **천체의 가호**\n하늘의 별들이 알려주는 운세로 더욱 정확한 상담을 받을 수 있습니다.",
    description_en: "A professional institution that analyzes fortune based on celestial constellations and movements of heavenly bodies. We provide unique consultations combining astronomy and fortune telling.\n\n🔮 **Celestial Fortune Telling**\nWe read fortune by analyzing the positions of constellations and celestial bodies.\n\n⭐ **Constellation Fortune Analysis**\n1. **Birth Constellation Analysis**: Innate tendencies and destiny\n2. **Current Constellation Position**: Understanding current fortune\n3. **Future Constellation Prediction**: Future fortune\n4. **Love Fortune Constellation**: Compatibility with partner\n5. **Career Fortune Constellation**: Suitable careers\n\n💡 **Blessing of Celestial Bodies**\nYou can receive more accurate consultations through fortune revealed by the stars in the sky.",
    description_zh: "基于天空星座与天体运动分析运势的专业机构。提供结合天文学与命理学的独特咨询。\n\n🔮 **天象命理学**\n分析星座与天体位置来解读运势。\n\n⭐ **星座运势分析**\n1. **出生星座分析**：天生倾向与命运\n2. **当前星座位置**：把握当前运势\n3. **未来星座预测**：未来的运势\n4. **恋爱运星座**：与恋人的合婚\n5. **职业运星座**：适合的职业\n\n💡 **天体的保佑**\n通过天空星星告知的运势，可以获得更准确的咨询。",
    description_ja: "天の星座と天体の動きを基に運勢を分析する専門機関です。天文学と命理学を組み合わせた独特な相談を提供します。\n\n🔮 **天象命理学**\n星座と天体の位置を分析して運勢を読みます。\n\n⭐ **星座運勢分析**\n1. **生年星座分析**：生まれ持った傾向と運命\n2. **現在星座位置**：現在の運勢の把握\n3. **未来星座予測**：これからの運勢\n4. **恋愛運星座**：恋人との相性\n5. **職業運星座**：適性に合った職業\n\n💡 **天体の加護**\n天の星々が教えてくれる運勢で、より正確な相談を受けることができます。",
    description_es: "Una institución profesional que analiza la fortuna basándose en constelaciones celestiales y movimientos de cuerpos celestes. Proporcionamos consultas únicas que combinan astronomía y adivinación.\n\n🔮 **Adivinación Celestial**\nLeemos la fortuna analizando las posiciones de constelaciones y cuerpos celestes.\n\n⭐ **Análisis de Fortuna por Constelación**\n1. **Análisis de Constelación de Nacimiento**: Tendencias innatas y destino\n2. **Posición Actual de Constelación**: Comprensión de la fortuna actual\n3. **Predicción de Constelación Futura**: Fortuna futura\n4. **Constelación de Fortuna Amorosa**: Compatibilidad con pareja\n5. **Constelación de Fortuna Profesional**: Carreras adecuadas\n\n💡 **Bendición de Cuerpos Celestes**\nPuedes recibir consultas más precisas a través de la fortuna revelada por las estrellas en el cielo.",
    main_image_url: "/images/images.png",
    gallery_images: [
      "/images/images.png",
      "/images/images-1.png",
      "/images/main_photo.png",
      "/images/sub_photo1.jpg",
      "/images/1651732113097.jpg"
    ],
    icon: "⭐",
    features: [
      { id: 1, icon: "🌟", text: "천문학과 명리학 결합" },
      { id: 2, icon: "🔮", text: "별자리 운세 분석" },
      { id: 3, icon: "⭐", text: "천체의 가호" },
      { id: 4, icon: "💬", text: "1:1 개인 맞춤 상담" },
      { id: 5, icon: "📋", text: "정확한 별자리 해석" }
    ],
    base_price: 52000,
    price_description: "1회 상담 기준 (약 1시간)",
    currency: "KRW",
    rating: 4.6,
    review_count: 178,
    business_hours: "평일 10:00 - 22:00, 주말 09:00 - 21:00",
    business_hours_ko: "평일 10:00 - 22:00, 주말 09:00 - 21:00",
    business_hours_en: "Weekdays 10:00 - 22:00, Weekends 09:00 - 21:00",
    business_hours_zh: "平日 10:00 - 22:00, 周末 09:00 - 21:00",
    business_hours_ja: "平日 10:00 - 22:00, 週末 09:00 - 21:00",
    business_hours_es: "Días laborables 10:00 - 22:00, Fines de semana 09:00 - 21:00",
    contact: {
      phone: "02-6789-0123",
      email: "info@cheonsang.com",
      address: "서울특별시 송파구 잠실동 456-78",
      website: "https://www.cheonsang.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.10",
        rating: 5,
        text: "별자리로 운세를 보는 것이 정말 신기했어요. 정확도가 높아서 놀랐습니다.",
        text_ko: "별자리로 운세를 보는 것이 정말 신기했어요. 정확도가 높아서 놀랐습니다.",
        text_en: "It was really amazing to see fortune through constellations. I was surprised by the high accuracy.",
        text_zh: "通过星座看运势真的很神奇。准确度很高，让我很惊讶。",
        text_ja: "星座で運勢を見ることが本当に不思議でした。正確度が高くて驚きました。",
        text_es: "Fue realmente asombroso ver la fortuna a través de constelaciones. Me sorprendió la alta precisión."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-10T00:00:00Z"
  },
  "7": {
    id: "7",
    title: "옥황상제신궁",
    title_ko: "옥황상제신궁",
    title_en: "Okhwang Sangje Shingung",
    title_zh: "玉皇上帝神宫",
    title_ja: "玉皇上帝神宮",
    title_es: "Okhwang Sangje Shingung",
    subtitle: "옥황상제의 가호를 받는 사주 상담",
    subtitle_ko: "옥황상제의 가호를 받는 사주 상담",
    subtitle_en: "Saju Consultation Blessed by the Jade Emperor",
    subtitle_zh: "受玉皇上帝保佑的四柱咨询",
    subtitle_ja: "玉皇上帝の加護を受ける四柱相談",
    subtitle_es: "Consulta Saju Bendecida por el Emperador de Jade",
    description: "옥황상제의 가호를 받는 최고급 사주 상담소입니다. 40년 경력의 원장이 직접 상담하여 정확하고 깊이 있는 운세를 알려드립니다.\n\n🔮 **옥황상제의 가호**\n천상의 최고신인 옥황상제의 축복을 받는 상담으로 더욱 정확한 운세를 알려드립니다.\n\n⭐ **프리미엄 상담 서비스**\n1. **사주팔자 상세 분석**: 정확한 생년월일시 분석\n2. **대운 세운 분석**: 운세의 흐름과 변화\n3. **궁합 분석**: 인연과 인간관계\n4. **택일 상담**: 중요한 날짜 선택\n5. **작명 개명**: 좋은 이름 짓기\n\n💡 **최고급 상담**\n옥황상제의 가호를 받는 프리미엄 상담으로 인생의 중요한 결정을 함께 합니다.",
    description_ko: "옥황상제의 가호를 받는 최고급 사주 상담소입니다. 40년 경력의 원장이 직접 상담하여 정확하고 깊이 있는 운세를 알려드립니다.\n\n🔮 **옥황상제의 가호**\n천상의 최고신인 옥황상제의 축복을 받는 상담으로 더욱 정확한 운세를 알려드립니다.\n\n⭐ **프리미엄 상담 서비스**\n1. **사주팔자 상세 분석**: 정확한 생년월일시 분석\n2. **대운 세운 분석**: 운세의 흐름과 변화\n3. **궁합 분석**: 인연과 인간관계\n4. **택일 상담**: 중요한 날짜 선택\n5. **작명 개명**: 좋은 이름 짓기\n\n💡 **최고급 상담**\n옥황상제의 가호를 받는 프리미엄 상담으로 인생의 중요한 결정을 함께 합니다.",
    description_en: "A premium Saju consultation center blessed by the Jade Emperor. The director with 40 years of experience personally consults to provide accurate and in-depth fortune readings.\n\n🔮 **Blessing of the Jade Emperor**\nWe provide more accurate fortune readings through consultations blessed by the Jade Emperor, the supreme god of heaven.\n\n⭐ **Premium Consultation Services**\n1. **Detailed Birth Chart Analysis**: Accurate analysis of birth date and time\n2. **Major and Annual Fortune Analysis**: Flow and changes of fortune\n3. **Compatibility Analysis**: Fate and relationships\n4. **Date Selection Consultation**: Choosing important dates\n5. **Naming Consultation**: Choosing good names\n\n💡 **Premium Consultation**\nWe help you make important life decisions through premium consultations blessed by the Jade Emperor.",
    description_zh: "受玉皇上帝保佑的顶级四柱咨询所。拥有40年经验的院长亲自咨询，为您提供准确深入的运势解读。\n\n🔮 **玉皇上帝的保佑**\n通过受天上最高神玉皇上帝祝福的咨询，为您提供更准确的运势解读。\n\n⭐ **高级咨询服务**\n1. **四柱八字详细分析**：准确的出生年月日时分析\n2. **大运岁运分析**：运势的流向与变化\n3. **合婚分析**：缘分与人际关系\n4. **择日咨询**：选择重要日期\n5. **起名改名**：起好名字\n\n💡 **顶级咨询**\n通过受玉皇上帝保佑的高级咨询，与您一起做出人生重要决定。",
    description_ja: "玉皇上帝の加護を受ける最高級四柱相談所です。40年の経験を持つ院長が直接相談し、正確で深い運勢をお伝えします。\n\n🔮 **玉皇上帝の加護**\n天上の最高神である玉皇上帝の祝福を受ける相談で、より正確な運勢をお伝えします。\n\n⭐ **プレミアム相談サービス**\n1. **四柱八字詳細分析**：正確な生年月日時分析\n2. **大運歳運分析**：運勢の流れと変化\n3. **相性分析**：縁と人間関係\n4. **擇日相談**：重要な日付の選択\n5. **命名改名**：良い名前付け\n\n💡 **最高級相談**\n玉皇上帝の加護を受けるプレミアム相談で、人生の重要な決定を共にします。",
    description_es: "Un centro de consulta Saju premium bendecido por el Emperador de Jade. El director con 40 años de experiencia consulta personalmente para proporcionar lecturas de fortuna precisas y profundas.\n\n🔮 **Bendición del Emperador de Jade**\nProporcionamos lecturas de fortuna más precisas a través de consultas bendecidas por el Emperador de Jade, el dios supremo del cielo.\n\n⭐ **Servicios de Consulta Premium**\n1. **Análisis Detallado de la Carta Natal**: Análisis preciso de fecha y hora de nacimiento\n2. **Análisis de Fortuna Mayor y Anual**: Flujo y cambios de la fortuna\n3. **Análisis de Compatibilidad**: Destino y relaciones\n4. **Consulta de Selección de Fechas**: Elegir fechas importantes\n5. **Consulta de Nombres**: Elegir buenos nombres\n\n💡 **Consulta Premium**\nTe ayudamos a tomar decisiones importantes en la vida a través de consultas premium bendecidas por el Emperador de Jade.",
    main_image_url: "/images/images-1.png",
    gallery_images: [
      "/images/images-1.png",
      "/images/main_photo.png",
      "/images/sub_photo1.jpg",
      "/images/sub_photo2.jpg",
      "/images/1651732113097.jpg"
    ],
    icon: "👑",
    features: [
      { id: 1, icon: "👑", text: "옥황상제의 가호" },
      { id: 2, icon: "👨‍🏫", text: "40년 경력 원장" },
      { id: 3, icon: "🔮", text: "프리미엄 상담" },
      { id: 4, icon: "💬", text: "1:1 개인 맞춤" },
      { id: 5, icon: "⭐", text: "최고급 운세 분석" }
    ],
    base_price: 65000,
    price_description: "1회 상담 기준 (약 1시간 30분)",
    currency: "KRW",
    rating: 4.9,
    review_count: 267,
    business_hours: "평일 09:00 - 21:00, 주말 09:00 - 20:00",
    business_hours_ko: "평일 09:00 - 21:00, 주말 09:00 - 20:00",
    business_hours_en: "Weekdays 09:00 - 21:00, Weekends 09:00 - 20:00",
    business_hours_zh: "平日 09:00 - 21:00, 周末 09:00 - 20:00",
    business_hours_ja: "平日 09:00 - 21:00, 週末 09:00 - 20:00",
    business_hours_es: "Días laborables 09:00 - 21:00, Fines de semana 09:00 - 20:00",
    contact: {
      phone: "02-7890-1234",
      email: "info@okhwang.com",
      address: "서울특별시 강남구 청담동 567-89",
      website: "https://www.okhwang.com"
    },
    reviews: [
      {
        id: 1,
        name: "김○○",
        date: "2024.01.09",
        rating: 5,
        text: "옥황상제의 가호를 받는 상담이라 정말 특별했어요. 원장님의 전문적인 분석이 인상적이었습니다.",
        text_ko: "옥황상제의 가호를 받는 상담이라 정말 특별했어요. 원장님의 전문적인 분석이 인상적이었습니다.",
        text_en: "It was really special because it was a consultation blessed by the Jade Emperor. The director's professional analysis was impressive.",
        text_zh: "因为是受玉皇上帝保佑的咨询，真的很特别。院长的专业分析令人印象深刻。",
        text_ja: "玉皇上帝の加護を受ける相談だったので本当に特別でした。院長の専門的な分析が印象的でした。",
        text_es: "Fue realmente especial porque era una consulta bendecida por el Emperador de Jade. El análisis profesional del director fue impresionante."
      }
    ],
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-09T00:00:00Z"
  }
};

// Business 8~21 reuse data from 1~7 in a cycle
for (let i = 8; i <= 21; i++) {
  const sourceId = ((i - 1) % 7) + 1; // Cycle through 1-7
  const sourceData = mockBusinessData[sourceId.toString()];
  if (sourceData) {
    // Deep clone the source data and update the id
    mockBusinessData[i.toString()] = {
      ...sourceData,
      id: i.toString(),
      reviews: sourceData.reviews.map((review: any) => ({ ...review }))
    };
  }
}

export default function BusinessDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, language } = useI18n();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviews, setReviews] = useState<BusinessReview[]>([]);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [isNavFixed, setIsNavFixed] = useState(false);
  const [showBottomPrice, setShowBottomPrice] = useState(false);
  const [guestCount, setGuestCount] = useState(1);
  const [showAllReviews, setShowAllReviews] = useState(false);
  
  // pseudo reviews (fallback when DB has no reviews) - localized by language
  const getPseudoReviews = (lang: string): BusinessReview[] => {
    const reviewsByLanguage: Record<string, BusinessReview[]> = {
      ko: [
        { id: 1001, name: '홍길동', date: '2024.12.01', rating: 5, text: '정말 친절하고 정확한 상담이었어요. 다음에도 이용할게요.' },
        { id: 1002, name: '김철수', date: '2024.11.20', rating: 4, text: '전반적으로 만족합니다. 설명이 이해하기 쉬웠어요.' },
        { id: 1003, name: '이영희', date: '2024.11.05', rating: 5, text: '정확도가 높아서 놀랐어요! 추천합니다.' },
        { id: 1004, name: '박민수', date: '2024.10.12', rating: 5, text: '가격 대비 최고의 경험이었습니다. 재방문 의사 있어요.' }
      ],
      en: [
        { id: 1001, name: 'John Smith', date: '2024.12.01', rating: 5, text: 'Really kind and accurate consultation. I will use this service again.' },
        { id: 1002, name: 'Mike Johnson', date: '2024.11.20', rating: 4, text: 'Overall satisfied. The explanation was easy to understand.' },
        { id: 1003, name: 'Sarah Wilson', date: '2024.11.05', rating: 5, text: 'Surprised by the high accuracy! I recommend it.' },
        { id: 1004, name: 'David Brown', date: '2024.10.12', rating: 5, text: 'Best experience for the price. I plan to return.' }
      ],
      zh: [
        { id: 1001, name: '李明', date: '2024.12.01', rating: 5, text: '真的很亲切，咨询也很准确。下次还会使用。' },
        { id: 1002, name: '王刚', date: '2024.11.20', rating: 4, text: '整体很满意。解释很容易理解。' },
        { id: 1003, name: '张丽', date: '2024.11.05', rating: 5, text: '准确度很高，让我很惊讶！推荐给大家。' },
        { id: 1004, name: '陈伟', date: '2024.10.12', rating: 5, text: '性价比最高的体验。有再次光临的意愿。' }
      ],
      ja: [
        { id: 1001, name: '田中太郎', date: '2024.12.01', rating: 5, text: '本当に親切で正確な相談でした。また利用します。' },
        { id: 1002, name: '佐藤花子', date: '2024.11.20', rating: 4, text: '全体的に満足しています。説明が分かりやすかったです。' },
        { id: 1003, name: '鈴木一郎', date: '2024.11.05', rating: 5, text: '正確度が高くて驚きました！おすすめします。' },
        { id: 1004, name: '高橋美穂', date: '2024.10.12', rating: 5, text: 'コスパ最高の体験でした。再訪問したいです。' }
      ],
      es: [
        { id: 1001, name: 'Carlos García', date: '2024.12.01', rating: 5, text: 'Realmente amable y consulta precisa. Volveré a usar este servicio.' },
        { id: 1002, name: 'María López', date: '2024.11.20', rating: 4, text: 'En general satisfecho. La explicación fue fácil de entender.' },
        { id: 1003, name: 'José Martín', date: '2024.11.05', rating: 5, text: '¡Sorprendido por la alta precisión! Lo recomiendo.' },
        { id: 1004, name: 'Ana Rodríguez', date: '2024.10.12', rating: 5, text: 'La mejor experiencia por el precio. Planeo volver.' }
      ]
    };
    
    return reviewsByLanguage[lang] || reviewsByLanguage.ko;
  };
  
  // 구글 맵 관련
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapObj = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showCopyToast, setShowCopyToast] = useState(false);
  const loaded = useGoogleMaps(apiKey);
  
  const getPerSessionShort = (lang: string) => {
    switch (lang) {
      case 'ko': return '/ 회';
      case 'en': return '/ session';
      case 'ja': return '/ 回';
      case 'zh': return '/ 次';
      case 'es': return '/ sesión';
      default: return '/ session';
    }
  };

  const getServiceText = (service: string, lang: string) => {
    const services: Record<string, Record<string, string>> = {
      'accurate_saju': { ko: '정확한 사주 상담', en: 'Accurate Saju Reading', ja: '正確な四柱推命', zh: '准确的四柱推命', es: 'Lectura Precisa de Saju' },
      'fortune_analysis': { ko: '운세 분석', en: 'Fortune Analysis', ja: '運勢分析', zh: '运势分析', es: 'Análisis de Fortuna' },
      'compatibility': { ko: '궁합 상담', en: 'Compatibility Reading', ja: '相性占い', zh: '姻缘咨询', es: 'Consulta de Compatibilidad' },
      'career_fortune': { ko: '직업 운세', en: 'Career Fortune', ja: '仕事運', zh: '事业运势', es: 'Fortuna Profesional' },
      'love_fortune': { ko: '연애 운세', en: 'Love Fortune', ja: '恋愛運', zh: '爱情运势', es: 'Fortuna en el Amor' },
      'wealth_fortune': { ko: '재물 운세', en: 'Wealth Fortune', ja: '金運', zh: '财运', es: 'Fortuna Financiera' }
    };
    return services[service]?.[lang] || services[service]?.['en'] || service;
  };

  const getNoChargeText = (lang: string) => {
    switch (lang) {
      case 'ko': return '아직 결제되지 않습니다';
      case 'en': return "You won't be charged yet";
      case 'ja': return 'まだ請求されません';
      case 'zh': return '暂不收费';
      case 'es': return 'Aún no se te cobrará';
      default: return "You won't be charged yet";
    }
  };

  const getGuestsText = (lang: string) => {
    switch (lang) {
      case 'ko': return '인원';
      case 'en': return 'Guests';
      case 'ja': return 'ゲスト';
      case 'zh': return '客人';
      case 'es': return 'Huéspedes';
      default: return 'Guests';
    }
  };

  const getLocalizedText = (key: string, lang: string) => {
    const translations: Record<string, Record<string, string>> = {
      'basic_information': { 
        ko: '기본 정보', 
        en: 'Basic Information', 
        ja: '基本情報', 
        zh: '基本信息', 
        es: 'Información Básica' 
      },
      'address': { 
        ko: '주소', 
        en: 'Address', 
        ja: '住所', 
        zh: '地址', 
        es: 'Dirección' 
      },
      'rating': { 
        ko: '평점', 
        en: 'Rating', 
        ja: '評価', 
        zh: '评分', 
        es: 'Calificación' 
      },
      'reviews': { 
        ko: '리뷰', 
        en: 'reviews', 
        ja: 'レビュー', 
        zh: '评论', 
        es: 'reseñas' 
      },
      'business_hours': { 
        ko: '영업시간', 
        en: 'Business Hours', 
        ja: '営業時間', 
        zh: '营业时间', 
        es: 'Horario de Atención' 
      },
      'phone': { 
        ko: '전화번호', 
        en: 'Phone', 
        ja: '電話番号', 
        zh: '电话', 
        es: 'Teléfono' 
      },
      'email': { 
        ko: '이메일', 
        en: 'Email', 
        ja: 'メール', 
        zh: '邮箱', 
        es: 'Email' 
      },
      'website': { 
        ko: '웹사이트', 
        en: 'Website', 
        ja: 'ウェブサイト', 
        zh: '网站', 
        es: 'Sitio Web' 
      }
    };
    return translations[key]?.[lang] || translations[key]?.['en'] || key;
  };


  // Helper function to detect language of review text
  const detectReviewLanguage = (text: string): string => {
    // Korean characters
    if (/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(text)) return 'ko';
    // Japanese characters (Hiragana, Katakana, Kanji)
    if (/[ひらがなカタカナ一-龯]/.test(text) || /[ひ-ゞ]/.test(text) || /[ァ-ヾ]/.test(text)) return 'ja';
    // Chinese characters (different from Japanese context)
    if (/[一-龯]/.test(text) && !/[ひらがなカタカナ]/.test(text) && /[，。！？]/.test(text)) return 'zh';
    // Spanish characters
    if (/[ñáéíóúü¡¿]/.test(text) || /\b(el|la|de|en|un|una|es|muy|con|que|se|por|para|como|más|su|año|años|hace|sido|tiene|puede|solo|desde|donde|cuando|porque|entre|sobre|hasta|durante|después|antes|mientras|aunque|sino|pero|cada|todo|todos|todas|esta|este|estos|estas|aquí|ahí|allí|cómo|cuál|cuáles|cuándo|cuánto|cuántos|cuántas|dónde|quién|quiénes|qué)\b/i.test(text)) return 'es';
    // English (default for Latin script)
    if (/[a-zA-Z]/.test(text)) return 'en';
    
    return 'ko'; // fallback
  };

  // Filter reviews by current language
  const getFilteredReviews = (allReviews: BusinessReview[]) => {
    const reviewsByLanguage = allReviews.filter(review => 
      detectReviewLanguage(review.text) === language
    );
    
    // If no reviews in current language, fall back to Korean
    if (reviewsByLanguage.length === 0) {
      return allReviews.filter(review => detectReviewLanguage(review.text) === 'ko');
    }
    
    return reviewsByLanguage;
  };

  // Copy to clipboard function with toast feedback
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showCopyFeedback();
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showCopyFeedback();
    }
  };

  // Show copy success feedback
  const showCopyFeedback = () => {
    setShowCopyToast(true);
    setTimeout(() => {
      setShowCopyToast(false);
    }, 2000); // Hide after 2 seconds
  };
  
  // 총 5개의 이미지 (사진 5개 + 더보기)
  const totalImages = 5;
  const maxIndex = 4; // 사진 4개까지 보이고 5번째에 더보기
  
  // 슬라이드 계산 (개별 사진 단위로)
  const getTranslateX = () => {
    const isMobile = window.innerWidth <= 768;
    return -currentImageIndex * (100 / (isMobile ? 2 : 4)); // 모바일: 2개씩, PC: 4개씩 보이므로
  };

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        setLoading(true);
        
        // Check if Supabase is configured
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        if (!supabaseUrl) {
          // Use mock data if Supabase is not configured
          if (mockBusinessData[id || '']) {
            console.log('Supabase not configured, using mock data for business:', id);
            const mockData = mockBusinessData[id || ''];
            
            // Helper function to get localized content based on current language
            const getLocalizedContent = (
              koreanField: string | undefined,
              englishField: string | undefined,
              chineseField: string | undefined,
              japaneseField: string | undefined,
              spanishField: string | undefined,
              fallback: string
            ) => {
              switch (language) {
                case 'ko':
                  return koreanField || englishField || fallback;
                case 'en':
                  return englishField || koreanField || fallback;
                case 'zh':
                  return chineseField || koreanField || englishField || fallback;
                case 'ja':
                  return japaneseField || koreanField || englishField || fallback;
                case 'es':
                  return spanishField || englishField || koreanField || fallback;
                default:
                  return englishField || koreanField || fallback;
              }
            };
            
            // Create localized business data from mock data
            const localizedBusinessData: Business = {
              ...mockData,
              title: getLocalizedContent(
                mockData.title_ko,
                mockData.title_en,
                mockData.title_zh,
                mockData.title_ja,
                mockData.title_es,
                mockData.title
              ),
              subtitle: getLocalizedContent(
                mockData.subtitle_ko,
                mockData.subtitle_en,
                mockData.subtitle_zh,
                mockData.subtitle_ja,
                mockData.subtitle_es,
                mockData.subtitle
              ),
              description: getLocalizedContent(
                mockData.description_ko,
                mockData.description_en,
                mockData.description_zh,
                mockData.description_ja,
                mockData.description_es,
                mockData.description
              ),
              business_hours: getLocalizedContent(
                mockData.business_hours_ko,
                mockData.business_hours_en,
                mockData.business_hours_zh,
                mockData.business_hours_ja,
                mockData.business_hours_es,
                mockData.business_hours
              )
            };
            
            setBusiness(localizedBusinessData);
            const allReviews = (mockData.reviews && mockData.reviews.length > 0) ? mockData.reviews : getPseudoReviews(language);
            setReviews(allReviews);
            setLoading(false);
            return;
          }
          setBusiness(null);
          setLoading(false);
          return;
        }
        
        // Supabase에서 locations 데이터 가져오기 (모든 localized fields 포함)
        const { data: locationData, error: locationError } = await supabase
          .from('locations')
          .select(`
            *, 
            title_ko, title_en, title_zh, title_ja, title_es,
            subtitle_ko, subtitle_en, subtitle_zh, subtitle_ja, subtitle_es,
            description_ko, description_en, description_zh, description_ja, description_es,
            business_hours_ko, business_hours_en, business_hours_zh, business_hours_ja, business_hours_es,
            price_description_ko, price_description_en, price_description_zh, price_description_ja, price_description_es,
            tagline_ko, tagline_en, tagline_zh, tagline_ja, tagline_es
          `)
          .eq('id', id)
          .single();

        if (locationError) {
          console.error('Error fetching location:', locationError);
          // Fallback to mock data if DB query fails
          if (mockBusinessData[id || '']) {
            console.log('Using mock data for business:', id);
            const mockData = mockBusinessData[id || ''];
            
            // Helper function to get localized content based on current language
            const getLocalizedContent = (
              koreanField: string | undefined,
              englishField: string | undefined,
              chineseField: string | undefined,
              japaneseField: string | undefined,
              spanishField: string | undefined,
              fallback: string
            ) => {
              switch (language) {
                case 'ko':
                  return koreanField || englishField || fallback;
                case 'en':
                  return englishField || koreanField || fallback;
                case 'zh':
                  return chineseField || koreanField || englishField || fallback;
                case 'ja':
                  return japaneseField || koreanField || englishField || fallback;
                case 'es':
                  return spanishField || englishField || koreanField || fallback;
                default:
                  return englishField || koreanField || fallback;
              }
            };
            
            // Create localized business data from mock data
            const localizedBusinessData: Business = {
              ...mockData,
              title: getLocalizedContent(
                mockData.title_ko,
                mockData.title_en,
                mockData.title_zh,
                mockData.title_ja,
                mockData.title_es,
                mockData.title
              ),
              subtitle: getLocalizedContent(
                mockData.subtitle_ko,
                mockData.subtitle_en,
                mockData.subtitle_zh,
                mockData.subtitle_ja,
                mockData.subtitle_es,
                mockData.subtitle
              ),
              description: getLocalizedContent(
                mockData.description_ko,
                mockData.description_en,
                mockData.description_zh,
                mockData.description_ja,
                mockData.description_es,
                mockData.description
              ),
              business_hours: getLocalizedContent(
                mockData.business_hours_ko,
                mockData.business_hours_en,
                mockData.business_hours_zh,
                mockData.business_hours_ja,
                mockData.business_hours_es,
                mockData.business_hours
              )
            };
            
            setBusiness(localizedBusinessData);
            const allReviews = (mockData.reviews && mockData.reviews.length > 0) ? mockData.reviews : getPseudoReviews(language);
            setReviews(allReviews);
            setLoading(false);
            return;
          }
          setBusiness(null);
          return;
        }

        if (!locationData) {
          // Fallback to mock data if no data found
          if (mockBusinessData[id || '']) {
            console.log('Using mock data for business:', id);
            const mockData = mockBusinessData[id || ''];
            
            // Helper function to get localized content based on current language
            const getLocalizedContent = (
              koreanField: string | undefined,
              englishField: string | undefined,
              chineseField: string | undefined,
              japaneseField: string | undefined,
              spanishField: string | undefined,
              fallback: string
            ) => {
              switch (language) {
                case 'ko':
                  return koreanField || englishField || fallback;
                case 'en':
                  return englishField || koreanField || fallback;
                case 'zh':
                  return chineseField || koreanField || englishField || fallback;
                case 'ja':
                  return japaneseField || koreanField || englishField || fallback;
                case 'es':
                  return spanishField || englishField || koreanField || fallback;
                default:
                  return englishField || koreanField || fallback;
              }
            };
            
            // Create localized business data from mock data
            const localizedBusinessData: Business = {
              ...mockData,
              title: getLocalizedContent(
                mockData.title_ko,
                mockData.title_en,
                mockData.title_zh,
                mockData.title_ja,
                mockData.title_es,
                mockData.title
              ),
              subtitle: getLocalizedContent(
                mockData.subtitle_ko,
                mockData.subtitle_en,
                mockData.subtitle_zh,
                mockData.subtitle_ja,
                mockData.subtitle_es,
                mockData.subtitle
              ),
              description: getLocalizedContent(
                mockData.description_ko,
                mockData.description_en,
                mockData.description_zh,
                mockData.description_ja,
                mockData.description_es,
                mockData.description
              ),
              business_hours: getLocalizedContent(
                mockData.business_hours_ko,
                mockData.business_hours_en,
                mockData.business_hours_zh,
                mockData.business_hours_ja,
                mockData.business_hours_es,
                mockData.business_hours
              )
            };
            
            setBusiness(localizedBusinessData);
            const allReviews = (mockData.reviews && mockData.reviews.length > 0) ? mockData.reviews : getPseudoReviews(language);
            setReviews(allReviews);
            setLoading(false);
            return;
          }
          setBusiness(null);
          return;
        }

        // location_reviews에서 리뷰 데이터 가져오기
        let reviewsData = null;
        let reviewsError = null;
        try {
          const result = await supabase
            .from('location_reviews')
            .select('*')
            .eq('location_id', id)
            .order('created_at', { ascending: false });
          reviewsData = result.data;
          reviewsError = result.error;
        } catch (err) {
          console.error('Error fetching reviews:', err);
          reviewsError = err as any;
        }

        if (reviewsError) {
          console.error('Error fetching reviews:', reviewsError);
        }

        // Helper function to get localized content based on current language
        const getLocalizedContent = (
          koreanField: string | undefined,
          englishField: string | undefined,
          chineseField: string | undefined,
          japaneseField: string | undefined,
          spanishField: string | undefined,
          fallback: string
        ) => {
          switch (language) {
            case 'ko':
              return koreanField || englishField || fallback;
            case 'en':
              return englishField || koreanField || fallback;
            case 'zh':
              return chineseField || koreanField || englishField || fallback;
            case 'ja':
              return japaneseField || koreanField || englishField || fallback;
            case 'es':
              return spanishField || englishField || koreanField || fallback;
            default:
              return englishField || koreanField || fallback;
          }
        };

        // Business 인터페이스에 맞게 데이터 변환
        const businessData: Business = {
          id: locationData.id,
          title: getLocalizedContent(
            locationData.title_ko,
            locationData.title_en,
            locationData.title_zh,
            locationData.title_ja,
            locationData.title_es,
            locationData.title || '사주 서비스'
          ),
          title_ko: locationData.title_ko,
          title_en: locationData.title_en,
          subtitle: getLocalizedContent(
            locationData.subtitle_ko,
            locationData.subtitle_en,
            locationData.subtitle_zh,
            locationData.subtitle_ja,
            locationData.subtitle_es,
            locationData.subtitle || '전통 사주와 현대 기술의 만남'
          ),
          subtitle_ko: locationData.subtitle_ko,
          subtitle_en: locationData.subtitle_en,
          description: getLocalizedContent(
            locationData.description_ko,
            locationData.description_en,
            locationData.description_zh,
            locationData.description_ja,
            locationData.description_es,
            locationData.description || '정확하고 상세한 사주 분석을 제공합니다.'
          ),
          description_ko: locationData.description_ko,
          description_en: locationData.description_en,
          main_image_url: locationData.main_image_url || locationData.image_url,
          gallery_images: locationData.gallery_images || [],
          icon: locationData.icon || '🔮',
          features: locationData.features || [],
          base_price: locationData.base_price || locationData.price || 29000,
          price_description: getLocalizedContent(
            locationData.price_description_ko,
            locationData.price_description_en,
            locationData.price_description_zh,
            locationData.price_description_ja,
            locationData.price_description_es,
            locationData.price_description || '1회 상담 기준'
          ),
          currency: locationData.currency || 'KRW',
          rating: locationData.rating || 4.5,
          review_count: locationData.review_count || 0,
          contact: {
            phone: locationData.phone || '02-1234-5678',
            email: locationData.email || 'info@saju.com',
            address: locationData.address || '서울특별시 강남구 역삼동',
            website: locationData.website
          },
          business_hours: getLocalizedContent(
            locationData.business_hours_ko,
            locationData.business_hours_en,
            locationData.business_hours_zh,
            locationData.business_hours_ja,
            locationData.business_hours_es,
            locationData.business_hours || 'Open 09:00 - 21:00'
          ),
          business_hours_ko: locationData.business_hours_ko,
          business_hours_en: locationData.business_hours_en,
          reviews: (reviewsData || []).map((review: any) => ({
            id: review.id,
            name: review.name,
            date: review.date,
            rating: review.rating,
            text: review.text
          })),
          created_at: locationData.created_at,
          updated_at: locationData.updated_at
        };

        setBusiness(businessData);
        const allReviews = (businessData.reviews && businessData.reviews.length > 0) ? businessData.reviews : getPseudoReviews(language);
        setReviews(allReviews);
        
        // Debug: Log the business data to check images
        console.log('Business Data:', {
          main_image_url: businessData.main_image_url,
          gallery_images: businessData.gallery_images,
          title: businessData.title
        });
      } catch (error) {
        console.error('Error fetching business:', error);
        setBusiness(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBusiness();
    }
  }, [id, language]);

  // 언어가 변경될 때 business state의 localized 필드 업데이트
  useEffect(() => {
    if (!business) return;

    // Helper function to get localized content based on current language
    const getLocalizedContent = (
      koreanField: string | undefined,
      englishField: string | undefined,
      chineseField: string | undefined,
      japaneseField: string | undefined,
      spanishField: string | undefined,
      fallback: string
    ) => {
      switch (language) {
        case 'ko':
          return koreanField || englishField || fallback;
        case 'en':
          return englishField || koreanField || fallback;
        case 'zh':
          return chineseField || koreanField || englishField || fallback;
        case 'ja':
          return japaneseField || koreanField || englishField || fallback;
        case 'es':
          return spanishField || englishField || koreanField || fallback;
        default:
          return englishField || koreanField || fallback;
      }
    };

    // Update business with localized content
    const updatedBusiness: Business = {
      ...business,
      title: getLocalizedContent(
        business.title_ko,
        business.title_en,
        business.title_zh,
        business.title_ja,
        business.title_es,
        business.title
      ),
      subtitle: getLocalizedContent(
        business.subtitle_ko,
        business.subtitle_en,
        business.subtitle_zh,
        business.subtitle_ja,
        business.subtitle_es,
        business.subtitle
      ),
      description: getLocalizedContent(
        business.description_ko,
        business.description_en,
        business.description_zh,
        business.description_ja,
        business.description_es,
        business.description
      ),
      business_hours: getLocalizedContent(
        business.business_hours_ko,
        business.business_hours_en,
        business.business_hours_zh,
        business.business_hours_ja,
        business.business_hours_es,
        business.business_hours
      )
    };

    setBusiness(updatedBusiness);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, business?.id]);

  // 스크롤 감지 useEffect
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShowScrollToTop(scrollTop > 300); // 300px 이상 스크롤하면 버튼 표시
      
      // nav bar가 화면에서 사라질 정도로 스크롤했을 때 고정
      // K-SAJU main nav bar 높이 + nav bar 자체 높이를 고려하여 200px로 설정
      setIsNavFixed(scrollTop > 200);
      
      // 가격과 예약 버튼을 하단에 고정 (nav bar가 사라질 정도로 스크롤했을 때)
      setShowBottomPrice(scrollTop > 200);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleBook = async () => {
    try {
      // TEMPORARY: Skip login check for development
      // TODO: Re-enable authentication before production
      
      // Original authentication code (commented out):
      // const { data: { session } } = await supabase.auth.getSession();
      // if (!session) {
      //   alert('Please log in to make a reservation.');
      //   navigate('/sign-in');
      //   return;
      // }
      
      // Directly navigate to booking page (no auth required)
      navigate(`/business/${id}/booking`);
    } catch (error) {
      console.error('Error navigating to booking:', error);
      // Still navigate to booking page even if there's an error
      navigate(`/business/${id}/booking`);
    }
  };

  const handlePrevImage = () => {
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
      // 모바일: 2개씩 이동 (0 → 2 → 4)
      setCurrentImageIndex((prev) => {
        if (prev >= 2) return prev - 2;
        if (prev >= 1) return 0;
        return 0;
      });
    } else {
      // PC: 4개씩 이동 (0 → 4)
      setCurrentImageIndex((prev) => {
        if (prev >= 4) return prev - 4;
        return 0;
      });
    }
  };

  const handleNextImage = () => {
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
      // 모바일: 2개씩 이동 (0 → 2 → 4)
      setCurrentImageIndex((prev) => {
        if (prev === 0) return 2;
        if (prev === 2) return 4;
        return prev;
      });
    } else {
      // PC: 4개씩 이동 (0 → 4)
      setCurrentImageIndex((prev) => {
        if (prev === 0) return 4;
        return prev;
      });
    }
  };

  const handleMoreImages = () => {
    // 더보기 버튼 클릭 시 첫 번째 사진을 팝업으로 표시
    setSelectedImageIndex(0);
    setIsImageModalOpen(true);
  };

  const handleImageClick = (index: number) => {
    // 더보기 버튼을 클릭한 경우 (index 4) 첫 번째 사진을 선택
    const actualIndex = index === 4 ? 0 : index;
    setSelectedImageIndex(actualIndex);
    setIsImageModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsImageModalOpen(false);
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedImageIndex(index);
  };


  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // 구글 맵 초기화
  useEffect(() => {
    console.log('Map initialization check:', { loaded, business: !!business, apiKey: !!apiKey });
    
    if (!apiKey) {
      setMapError('Google Maps API 키가 설정되지 않았습니다.');
      return;
    }
    
    if (!loaded) {
      console.log('Google Maps API not loaded yet');
      return;
    }
    
    if (!business) {
      console.log('Business data not loaded yet');
      return;
    }
    
    if (!mapRef.current) {
      console.log('Map container not ready');
      return;
    }
    
    if (!window.google || !window.google.maps || !window.google.maps.Geocoder) {
      console.log('Google Maps API not fully available:', {
        google: !!window.google,
        maps: !!(window.google && window.google.maps),
        geocoder: !!(window.google && window.google.maps && window.google.maps.Geocoder)
      });
      setMapError('Google Maps API가 완전히 로드되지 않았습니다.');
      return;
    }

    console.log('Initializing map for address:', business.contact.address);

    try {
      // 주소를 좌표로 변환 (Geocoding)
      const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: business.contact.address }, (results: any, status: any) => {
      console.log('Geocoding result:', { status, results });
      
      let location;
      
      if (status === 'OK' && results[0]) {
        location = results[0].geometry.location;
        console.log('Location found:', location.toString());
      } else {
        console.warn('Geocoding failed, using default location');
        // 기본 위치: 서울 강남구 중심
        location = new (window as any).google.maps.LatLng(37.5665, 126.978);
      }
      
      try {
        // 지도 초기화
        mapObj.current = new (window as any).google.maps.Map(mapRef.current, {
          center: location,
          zoom: 15,
          mapId: "d3fault",
          clickableIcons: false,
          disableDefaultUI: false,
          styles: [
            { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
            { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
            { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
            { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
            { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] }
          ]
        });

        // 마커 추가
        markerRef.current = new (window as any).google.maps.Marker({
          position: location,
          map: mapObj.current,
          title: business.title,
          animation: (window as any).google.maps.Animation.DROP
        });

        // 정보창 추가
        const infoWindow = new (window as any).google.maps.InfoWindow({
          content: `
            <div style="padding: 10px;">
              <h3 style="margin: 0 0 5px 0; color: #1f2937;">${business.title}</h3>
              <p style="margin: 0; color: #6b7280; font-size: 14px;">${business.contact.address}</p>
              <p style="margin: 5px 0 0 0; color: #6b7280; font-size: 14px;">${business.contact.phone}</p>
            </div>
          `
        });

        markerRef.current.addListener("click", () => {
          infoWindow.open(mapObj.current, markerRef.current);
        });

        setMapLoaded(true);
        setMapError(null);
        console.log('Map initialized successfully');
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError('지도를 초기화하는 중 오류가 발생했습니다.');
      }
    });
    } catch (error) {
      console.error('Error creating geocoder:', error);
      setMapError('Google Maps 초기화 중 오류가 발생했습니다.');
    }
  }, [loaded, business, apiKey]);

  const formatPrice = (price: number, currency: string) => {
    switch (currency) {
      case 'KRW':
        return `₩${price.toLocaleString()}`;
      case 'USD':
        return `$${price}`;
      case 'EUR':
        return `€${price}`;
      case 'JPY':
        return `¥${price}`;
      default:
        return `₩${price.toLocaleString()}`;
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star key={i} filled={i <= rating}>
          ★
        </Star>
      );
    }
    return stars;
  };

  // 리뷰 표시 로직 - 모든 리뷰 표시 (언어별 텍스트는 각 리뷰에서 선택)
  const reviewsPerPage = 3;
  const totalReviews = reviews.length;
  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, reviewsPerPage);


  if (loading) {
    return (
      <Container $language={language}>
        <ContentWrapper $isNavFixed={isNavFixed} $language={language}>
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p>{t('loading')}</p>
          </div>
        </ContentWrapper>
      </Container>
    );
  }

  if (!business) {
    return (
      <Container $language={language}>
        <ContentWrapper $isNavFixed={isNavFixed} $language={language}>
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <p>{t('businessNotFoundError')}</p>
          </div>
        </ContentWrapper>
      </Container>
    );
  }

  return (
    <Container $language={language}>
      <ContentWrapper $isNavFixed={isNavFixed} $language={language}>
        {/* Airbnb-style image gallery */}
        <ImageGallery>
          <ImageGrid>
            <MainImage 
              $imageUrl={business.main_image_url || business.gallery_images?.[0]}
              onClick={() => handleImageClick(0)}
            >
              {!business.main_image_url && !business.gallery_images?.[0] && t('mainPhoto')}
            </MainImage>
            <ThumbnailImage 
              $imageUrl={business.gallery_images?.[1]}
              onClick={() => handleImageClick(1)}
            >
              {!business.gallery_images?.[1] && `${t('photo')} 2`}
            </ThumbnailImage>
            <ThumbnailImage 
              $imageUrl={business.gallery_images?.[2]}
              onClick={() => handleImageClick(2)}
            >
              {!business.gallery_images?.[2] && `${t('photo')} 3`}
            </ThumbnailImage>
          </ImageGrid>
          <ShowAllPhotosButton onClick={handleMoreImages}>
            <CameraIcon style={{ width: 16, height: 16 }} />
            {t('showAllPhotos')}
          </ShowAllPhotosButton>
        </ImageGallery>

        {/* Airbnb-style main layout */}
        <MainLayout>
          <MainContent>
            {/* Business header */}
            <Section>
              <div style={{ marginBottom: '8px' }}>
                <h1 style={{ 
                  fontSize: '32px', 
                  fontWeight: '700', 
                  color: '#222222',
                  margin: 0,
                  lineHeight: '1.2',
                  fontFamily: getFontFamily(language, 'heading')
                }}>{business.title}</h1>
              </div>
            </Section>

            {/* Overview section */}
            <Section id="overview">
              <SectionHeader $language={language}>{t('overview')}</SectionHeader>
              <FormattedDescription description={business.description} />
            </Section>

            {/* Services section */}
            <Section id="amenities">
              <SectionHeader $language={language}>{t('services')}</SectionHeader>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <SparklesIcon style={{ width: 20, height: 20, color: '#6366f1' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('accurate_saju', language)}</span>
                </div>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <StarIconOutline style={{ width: 20, height: 20, color: '#f59e0b' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('fortune_analysis', language)}</span>
                </div>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <UserGroupIcon style={{ width: 20, height: 20, color: '#ec4899' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('compatibility', language)}</span>
                </div>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <BriefcaseIcon style={{ width: 20, height: 20, color: '#10b981' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('career_fortune', language)}</span>
                </div>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <HeartIcon style={{ width: 20, height: 20, color: '#ef4444' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('love_fortune', language)}</span>
                </div>
                <div style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <CurrencyDollarIcon style={{ width: 20, height: 20, color: '#059669' }} />
                  <span style={{ color: '#222222', fontSize: '16px' }}>{getServiceText('wealth_fortune', language)}</span>
                </div>
              </div>
            </Section>
          </MainContent>

          <Sidebar>
            {/* Booking card */}
            <BookingCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 700 }}>{formatPrice(business.base_price, business.currency)}</span>
                  <span style={{ fontSize: 16, color: '#717171' }}>{getPerSessionShort(language)}</span>
                </div>
                <div style={{ fontSize: 14, color: '#222222', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <StarIconSolid style={{ width: 16, height: 16, color: '#fbbf24' }} />
                  {business.rating} · {business.review_count} reviews
                </div>
              </div>
              
              {/* Guest counter */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ marginBottom: 12, fontSize: 16, fontWeight: 600, color: '#222222' }}>
                  {t('guests')}
                </div>
                <div style={{ border: '1px solid #dddddd', borderRadius: 8, padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      border: '1px solid #dddddd',
                      background: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: guestCount > 1 ? 'pointer' : 'not-allowed',
                      opacity: guestCount > 1 ? 1 : 0.5
                    }}
                    onClick={() => guestCount > 1 && setGuestCount(guestCount - 1)}
                  >
                    <MinusIcon style={{ width: 16, height: 16, color: '#666' }} />
                  </button>
                  <span style={{ fontSize: 16, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>
                    {guestCount}
                  </span>
                  <button
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      border: '1px solid #dddddd',
                      background: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    onClick={() => setGuestCount(guestCount + 1)}
                  >
                    <PlusIcon style={{ width: 16, height: 16, color: '#666' }} />
                  </button>
                </div>
              </div>
              
              <BookingButton style={{ width: '100%' }} onClick={handleBook}>{t('reserve')}</BookingButton>
              <div style={{ marginTop: 8, textAlign: 'center', fontSize: 13, color: '#717171' }}>
                {t('noChargeYet')}
              </div>
            </BookingCard>

            {/* Info card (right side, above map) */}
            <InfoCard>
              <CardTitle>{getLocalizedText('basic_information', language)}</CardTitle>
              <BusinessInfoItem>
                <BusinessInfoLabel style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPinIcon style={{ width: 16, height: 16, color: '#6b7280' }} />
                  {getLocalizedText('address', language)}
                </BusinessInfoLabel>
                <BusinessInfoValue onClick={() => copyToClipboard(business.contact.address)}>
                  {business.contact.address}
                </BusinessInfoValue>
              </BusinessInfoItem>
              <BusinessInfoItem>
                <BusinessInfoLabel style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StarIconOutline style={{ width: 16, height: 16, color: '#6b7280' }} />
                  {getLocalizedText('rating', language)}
                </BusinessInfoLabel>
                <BusinessInfoValue onClick={() => copyToClipboard(`${business.rating} (${business.review_count} ${getLocalizedText('reviews', language)})`)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <StarIconSolid style={{ width: 16, height: 16, color: '#fbbf24' }} />
                    {business.rating} ({business.review_count} {getLocalizedText('reviews', language)})
                  </div>
                </BusinessInfoValue>
              </BusinessInfoItem>
              <BusinessInfoItem>
                <BusinessInfoLabel style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ClockIcon style={{ width: 16, height: 16, color: '#6b7280' }} />
                  {getLocalizedText('business_hours', language)}
                </BusinessInfoLabel>
                <BusinessInfoValue onClick={() => copyToClipboard(business.business_hours)}>
                  {business.business_hours}
                </BusinessInfoValue>
              </BusinessInfoItem>
              <BusinessInfoItem>
                <BusinessInfoLabel style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PhoneIcon style={{ width: 16, height: 16, color: '#6b7280' }} />
                  {getLocalizedText('phone', language)}
                </BusinessInfoLabel>
                <BusinessInfoValue onClick={() => copyToClipboard(business.contact.phone)}>
                  {business.contact.phone}
                </BusinessInfoValue>
              </BusinessInfoItem>
            </InfoCard>

            {/* Map card */}
            <InfoCard style={{ padding: 0 }}>
              {!apiKey && (
                <div style={{ padding: '1rem' }}>
                  <MapNotice>
                    {t('mapNotAvailableText')}
                  </MapNotice>
                </div>
              )}
              {apiKey && mapError && (
                <div style={{ padding: '1rem' }}>
                  <MapNotice>
                    {t('mapErrorText')}
                  </MapNotice>
                </div>
              )}
              <MapContainer>
                {apiKey && !mapLoaded && !mapError && (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%', 
                    color: '#6b7280',
                    fontSize: '0.9rem'
                  }}>
                    {t('mapLoadingText')}
                  </div>
                )}
                <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
              </MapContainer>
            </InfoCard>
          </Sidebar>
        </MainLayout>

        {/* Reviews section - comes last on mobile */}
        <div style={{ 
          padding: '48px 24px', 
          borderTop: '1px solid #ebebeb', 
          marginTop: 48,
          order: 3
        }}>
          <Section id="reviews" style={{ paddingBottom: 0, borderBottom: 'none' }}>
            <div style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
                <StarIconSolid style={{ width: 24, height: 24, color: '#fbbf24', marginRight: 4 }} />
                <span style={{ fontSize: 28, fontWeight: 600, color: '#222222' }}>{business.rating}</span>
                <span style={{ fontSize: 18, color: '#717171', marginLeft: 4 }}>·</span>
                <span style={{ fontSize: 18, color: '#717171', marginLeft: 4 }}>{business.review_count} reviews</span>
              </div>
              
              {/* Category ratings grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '16px 24px',
                marginBottom: 32
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('accuracy')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${(business.rating / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{business.rating}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('communication')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${((business.rating + 0.2) / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{(business.rating + 0.2).toFixed(1)}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('value')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${((business.rating - 0.1) / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{(business.rating - 0.1).toFixed(1)}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('serviceQuality')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${(business.rating / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{business.rating}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('professionalism')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${((business.rating + 0.1) / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{(business.rating + 0.1).toFixed(1)}</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#222222', fontSize: 14 }}>{t('timeliness')}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ 
                      width: 80, 
                      height: 4, 
                      backgroundColor: '#EBEBEB', 
                      borderRadius: 2,
                      position: 'relative'
                    }}>
                      <div style={{
                        width: `${((business.rating - 0.05) / 5) * 100}%`,
                        height: '100%',
                        backgroundColor: '#222222',
                        borderRadius: 2
                      }} />
                    </div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#222222', minWidth: 24 }}>{(business.rating - 0.05).toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '40px 24px' }}>
              {displayedReviews.map((rv) => {
                // Get localized review text based on current language
                const getLocalizedReviewText = () => {
                  switch (language) {
                    case 'ko':
                      return rv.text_ko || rv.text_en || rv.text;
                    case 'en':
                      return rv.text_en || rv.text_ko || rv.text;
                    case 'zh':
                      return rv.text_zh || rv.text_ko || rv.text_en || rv.text;
                    case 'ja':
                      return rv.text_ja || rv.text_ko || rv.text_en || rv.text;
                    case 'es':
                      return rv.text_es || rv.text_en || rv.text_ko || rv.text;
                    default:
                      return rv.text_en || rv.text_ko || rv.text;
                  }
                };
                
                return (
                <div key={rv.id} style={{ 
                  padding: 0,
                  background: 'transparent',
                  borderBottom: '1px solid #ebebeb',
                  paddingBottom: 24
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                    <div style={{ 
                      width: 40, 
                      height: 40, 
                      borderRadius: '50%', 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontWeight: 600, 
                      color: 'white',
                      fontSize: 16,
                      flexShrink: 0
                    }}>
                      {rv.name?.slice(0,1) || 'U'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <strong style={{ color: '#222222', fontSize: 16, fontWeight: 600 }}>{rv.name || 'User'}</strong>
                      </div>
                      <div style={{ color: '#717171', fontSize: 14, marginBottom: 12 }}>{rv.date}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 12 }}>
                        {Array.from({ length: 5 }, (_, i) => (
                          i < rv.rating ? (
                            <StarIconSolid key={i} style={{ width: 12, height: 12, color: '#FF5A5F' }} />
                          ) : (
                            <StarIconOutline key={i} style={{ width: 12, height: 12, color: '#e5e7eb' }} />
                          )
                        ))}
                      </div>
                      <p style={{ 
                        margin: 0, 
                        color: '#222222', 
                        lineHeight: 1.6, 
                        fontSize: 16,
                        fontWeight: 400 
                      }}>
                        {getLocalizedReviewText()}
                      </p>
                    </div>
                  </div>
                </div>
              )})}
            </div>
            
            {/* Show all reviews button */}
            {totalReviews > reviewsPerPage && !showAllReviews && (
              <div style={{ marginTop: 32, marginBottom: 16 }}>
                <button style={{
                  background: 'transparent',
                  border: '1px solid #222222',
                  borderRadius: 8,
                  padding: '14px 24px',
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#222222',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLButtonElement).style.backgroundColor = '#f7f7f7';
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLButtonElement).style.backgroundColor = 'transparent';
                }}
                onClick={() => setShowAllReviews(true)}
                >
                  {t('showAllReviews')} {totalReviews}
                </button>
              </div>
            )}
          </Section>

          {/* 위치 섹션: 지도 카드에 표시하므로 제거 */}

          {/* 연락처 섹션 제거: 정보 카드에 포함됨 */}
        </div>
      </ContentWrapper>
      
      {/* 이미지 모달 */}
      {isImageModalOpen && business.gallery_images && (
        <ImageModalOverlay onClick={handleCloseModal}>
          <ImageModalCloseButton onClick={handleCloseModal}>
            ×
          </ImageModalCloseButton>
          <ImageModalMainImage 
            $imageUrl={business.gallery_images[selectedImageIndex]}
            onClick={(e) => e.stopPropagation()}
          >
            {!business.gallery_images[selectedImageIndex] && `${t('photo')} ${selectedImageIndex + 1}`}
          </ImageModalMainImage>
          <ImageModalThumbnails onClick={(e) => e.stopPropagation()}>
            {business.gallery_images.map((imageUrl, index) => (
              <ImageModalThumbnail
                key={index}
                $active={selectedImageIndex === index}
                $imageUrl={imageUrl}
                onClick={() => handleThumbnailClick(index)}
              >
                {!imageUrl && `${t('photo')} ${index + 1}`}
              </ImageModalThumbnail>
            ))}
          </ImageModalThumbnails>
        </ImageModalOverlay>
      )}
      
      {/* Mobile bottom bar */}
      <MobileBottomBar style={{ display: showBottomPrice ? 'flex' : 'none' }}>
        <div style={{ width: '100%', maxWidth: 1120, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <MobilePriceDisplay>
            <span className="currency">{formatPrice(business.base_price, business.currency)}</span>
            <span className="period">{getPerSessionShort(language)}</span>
          </MobilePriceDisplay>
          <MobileBookingButton onClick={handleBook}>{t('reserve')}</MobileBookingButton>
        </div>
      </MobileBottomBar>
      
      {/* Scroll to top button */}
      <ScrollToTopButton visible={showScrollToTop} showBottomPrice={showBottomPrice} onClick={handleScrollToTop}>
        <ChevronUpIcon style={{ width: 24, height: 24 }} />
      </ScrollToTopButton>

      {/* Copy success toast */}
      <CopyToast visible={showCopyToast}>
        ✅ {t('copiedToClipboard')}
      </CopyToast>
    </Container>
  );
}
