import React from 'react';
import {
  FiSun,
  FiWind,
  FiSmile,
  FiShield,
  FiUsers,
  FiLayers,
  FiAperture,
  FiHeart,
  FiTrendingUp,
  FiBookOpen,
  FiGrid,
  FiMessageCircle,
  FiCompass,
  FiActivity,
  FiSliders,
  FiTarget,
  FiStar,
  FiZap,
} from 'react-icons/fi';
const symbols = {
  beckDepression: [FiSun, '#b55d43', '#fff0e4'],
  beckAnxiety: [FiWind, '#337c98', '#eaf5fa'],
  CDI: [FiSmile, '#bd7b15', '#fff7d9'],
  RCMAS: [FiShield, '#8064ac', '#f3eefb'],
  cannor: [FiUsers, '#25736c', '#e8f5f1'],
  cattell: [FiLayers, '#5f587e', '#f0edf6'],
  gardner: [FiAperture, '#b05b72', '#fff0f4'],
  GHQ: [FiHeart, '#437c51', '#edf7ed'],
  hermans: [FiTrendingUp, '#ae6f21', '#fff5df'],
  LASSI: [FiBookOpen, '#3c6ca8', '#edf3fc'],
  MBTI: [FiGrid, '#6d63a2', '#f0edfb'],
  custom: [FiMessageCircle, '#8b7451', '#f7f0e5'],
  haland: [FiCompass, '#27776c', '#e4f6f1'],
  izenk: [FiActivity, '#a35468', '#fbecf0'],
  neo: [FiSliders, '#778439', '#f1f5df'],
  standardRaven: [FiTarget, '#385e87', '#eaf0f8'],
  childRaven: [FiStar, '#b67f1e', '#fff7dd'],
  proRaven: [FiZap, '#7256a7', '#f2edfb'],
};
export default function ExamSymbol({id, size = 26}) {
  const [Icon, color, background] = symbols[id] || [
    FiCompass,
    '#287765',
    '#edf6f2',
  ];
  return (
    <span
      className="exam-symbol"
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size + 24,
        height: size + 24,
        borderRadius: 16,
        color,
        background,
        flexShrink: 0,
      }}>
      <Icon size={size} />
    </span>
  );
}
