'use client';

import React, { useSyncExternalStore } from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import type { IconType } from 'react-icons';
import {
  ArrowLeft as LArrowLeft, LayoutDashboard as LLayoutDashboard, BarChart3 as LBarChart3, Users as LUsers, Tags as LTags, Layers as LLayers,
  Milestone as LMilestone, FileText as LFileText, Send as LSend, Clock as LClock, Zap as LZap, Keyboard as LKeyboard,
  ShoppingBag as LShoppingBag, Package as LPackage, Share2 as LShare2, FormInput as LFormInput, Link2 as LLink2, Phone as LPhone,
  UserPlus as LUserPlus, CreditCard as LCreditCard, Receipt as LReceipt, Settings as LSettings, Kanban as LKanban, CalendarCheck as LCalendarCheck,
  Menu as LMenu, X as LX, LogOut as LLogOut, Database as LDatabase, FileDown as LFileDown, MessageCircle as LMessageCircle,
  ImageIcon as LImageIcon, Wrench as LWrench, BookOpen as LBookOpen, Megaphone as LMegaphone, Wallet as LWallet, Palette as LPalette,
  Brain as LBrain, Plug as LPlug, Sparkles as LSparkles, PiggyBank as LPiggyBank, Shield as LShield, Puzzle as LPuzzle,
  LifeBuoy as LLifeBuoy, QrCode as LQrCode, History as LHistory, PhoneCall as LPhoneCall, Paintbrush as LPaintbrush, Store as LStore,
  List as LList, Scale as LScale, Stethoscope as LStethoscope, ClipboardList as LClipboardList, Pill as LPill, GraduationCap as LGraduationCap,
  LayoutGrid as LLayoutGrid, Building2 as LBuilding2, Briefcase as LBriefcase, Hotel as LHotel, Scissors as LScissors, Plane as LPlane,
  Globe as LGlobe, Bell as LBell, Search as LSearch, ChevronDown as LChevronDown, RefreshCw as LRefreshCw, Plus as LPlus,
  PanelLeftClose as LPanelLeftClose, PanelLeftOpen as LPanelLeftOpen, ArrowRight as LArrowRight, MessageSquare as LMessageSquare, CheckCheck as LCheckCheck, Eye as LEye,
  AlertCircle as LAlertCircle, WifiOff as LWifiOff, LayoutTemplate as LLayoutTemplate, Calendar as LCalendar, TrendingUp as LTrendingUp, BellRing as LBellRing,
} from 'lucide-react';
import {
  PiArrowLeftThin, PiArrowLeft, PiArrowLeftBold, PiArrowLeftFill, PiArrowLeftDuotone,
  PiSquaresFourThin, PiSquaresFour, PiSquaresFourBold, PiSquaresFourFill, PiSquaresFourDuotone,
  PiChartBarThin, PiChartBar, PiChartBarBold, PiChartBarFill, PiChartBarDuotone,
  PiUsersThin, PiUsers, PiUsersBold, PiUsersFill, PiUsersDuotone,
  PiTagThin, PiTag, PiTagBold, PiTagFill, PiTagDuotone,
  PiStackThin, PiStack, PiStackBold, PiStackFill, PiStackDuotone,
  PiPathThin, PiPath, PiPathBold, PiPathFill, PiPathDuotone,
  PiFileTextThin, PiFileText, PiFileTextBold, PiFileTextFill, PiFileTextDuotone,
  PiPaperPlaneTiltThin, PiPaperPlaneTilt, PiPaperPlaneTiltBold, PiPaperPlaneTiltFill, PiPaperPlaneTiltDuotone,
  PiClockThin, PiClock, PiClockBold, PiClockFill, PiClockDuotone,
  PiLightningThin, PiLightning, PiLightningBold, PiLightningFill, PiLightningDuotone,
  PiKeyboardThin, PiKeyboard, PiKeyboardBold, PiKeyboardFill, PiKeyboardDuotone,
  PiShoppingBagThin, PiShoppingBag, PiShoppingBagBold, PiShoppingBagFill, PiShoppingBagDuotone,
  PiPackageThin, PiPackage, PiPackageBold, PiPackageFill, PiPackageDuotone,
  PiShareNetworkThin, PiShareNetwork, PiShareNetworkBold, PiShareNetworkFill, PiShareNetworkDuotone,
  PiTextboxThin, PiTextbox, PiTextboxBold, PiTextboxFill, PiTextboxDuotone,
  PiLinkThin, PiLink, PiLinkBold, PiLinkFill, PiLinkDuotone,
  PiPhoneThin, PiPhone, PiPhoneBold, PiPhoneFill, PiPhoneDuotone,
  PiUserPlusThin, PiUserPlus, PiUserPlusBold, PiUserPlusFill, PiUserPlusDuotone,
  PiCreditCardThin, PiCreditCard, PiCreditCardBold, PiCreditCardFill, PiCreditCardDuotone,
  PiReceiptThin, PiReceipt, PiReceiptBold, PiReceiptFill, PiReceiptDuotone,
  PiGearThin, PiGear, PiGearBold, PiGearFill, PiGearDuotone,
  PiKanbanThin, PiKanban, PiKanbanBold, PiKanbanFill, PiKanbanDuotone,
  PiCalendarCheckThin, PiCalendarCheck, PiCalendarCheckBold, PiCalendarCheckFill, PiCalendarCheckDuotone,
  PiListThin, PiList, PiListBold, PiListFill, PiListDuotone,
  PiXThin, PiX, PiXBold, PiXFill, PiXDuotone,
  PiSignOutThin, PiSignOut, PiSignOutBold, PiSignOutFill, PiSignOutDuotone,
  PiDatabaseThin, PiDatabase, PiDatabaseBold, PiDatabaseFill, PiDatabaseDuotone,
  PiFileArrowDownThin, PiFileArrowDown, PiFileArrowDownBold, PiFileArrowDownFill, PiFileArrowDownDuotone,
  PiChatCircleThin, PiChatCircle, PiChatCircleBold, PiChatCircleFill, PiChatCircleDuotone,
  PiImageThin, PiImage, PiImageBold, PiImageFill, PiImageDuotone,
  PiWrenchThin, PiWrench, PiWrenchBold, PiWrenchFill, PiWrenchDuotone,
  PiBookOpenThin, PiBookOpen, PiBookOpenBold, PiBookOpenFill, PiBookOpenDuotone,
  PiMegaphoneThin, PiMegaphone, PiMegaphoneBold, PiMegaphoneFill, PiMegaphoneDuotone,
  PiWalletThin, PiWallet, PiWalletBold, PiWalletFill, PiWalletDuotone,
  PiPaletteThin, PiPalette, PiPaletteBold, PiPaletteFill, PiPaletteDuotone,
  PiBrainThin, PiBrain, PiBrainBold, PiBrainFill, PiBrainDuotone,
  PiPlugThin, PiPlug, PiPlugBold, PiPlugFill, PiPlugDuotone,
  PiSparkleThin, PiSparkle, PiSparkleBold, PiSparkleFill, PiSparkleDuotone,
  PiPiggyBankThin, PiPiggyBank, PiPiggyBankBold, PiPiggyBankFill, PiPiggyBankDuotone,
  PiShieldThin, PiShield, PiShieldBold, PiShieldFill, PiShieldDuotone,
  PiPuzzlePieceThin, PiPuzzlePiece, PiPuzzlePieceBold, PiPuzzlePieceFill, PiPuzzlePieceDuotone,
  PiLifebuoyThin, PiLifebuoy, PiLifebuoyBold, PiLifebuoyFill, PiLifebuoyDuotone,
  PiQrCodeThin, PiQrCode, PiQrCodeBold, PiQrCodeFill, PiQrCodeDuotone,
  PiClockCounterClockwiseThin, PiClockCounterClockwise, PiClockCounterClockwiseBold, PiClockCounterClockwiseFill, PiClockCounterClockwiseDuotone,
  PiPhoneCallThin, PiPhoneCall, PiPhoneCallBold, PiPhoneCallFill, PiPhoneCallDuotone,
  PiPaintBrushThin, PiPaintBrush, PiPaintBrushBold, PiPaintBrushFill, PiPaintBrushDuotone,
  PiStorefrontThin, PiStorefront, PiStorefrontBold, PiStorefrontFill, PiStorefrontDuotone,
  PiScalesThin, PiScales, PiScalesBold, PiScalesFill, PiScalesDuotone,
  PiStethoscopeThin, PiStethoscope, PiStethoscopeBold, PiStethoscopeFill, PiStethoscopeDuotone,
  PiClipboardTextThin, PiClipboardText, PiClipboardTextBold, PiClipboardTextFill, PiClipboardTextDuotone,
  PiPillThin, PiPill, PiPillBold, PiPillFill, PiPillDuotone,
  PiGraduationCapThin, PiGraduationCap, PiGraduationCapBold, PiGraduationCapFill, PiGraduationCapDuotone,
  PiGridFourThin, PiGridFour, PiGridFourBold, PiGridFourFill, PiGridFourDuotone,
  PiBuildingsThin, PiBuildings, PiBuildingsBold, PiBuildingsFill, PiBuildingsDuotone,
  PiBriefcaseThin, PiBriefcase, PiBriefcaseBold, PiBriefcaseFill, PiBriefcaseDuotone,
  PiBuildingOfficeThin, PiBuildingOffice, PiBuildingOfficeBold, PiBuildingOfficeFill, PiBuildingOfficeDuotone,
  PiScissorsThin, PiScissors, PiScissorsBold, PiScissorsFill, PiScissorsDuotone,
  PiAirplaneTiltThin, PiAirplaneTilt, PiAirplaneTiltBold, PiAirplaneTiltFill, PiAirplaneTiltDuotone,
  PiGlobeThin, PiGlobe, PiGlobeBold, PiGlobeFill, PiGlobeDuotone,
  PiBellThin, PiBell, PiBellBold, PiBellFill, PiBellDuotone,
  PiMagnifyingGlassThin, PiMagnifyingGlass, PiMagnifyingGlassBold, PiMagnifyingGlassFill, PiMagnifyingGlassDuotone,
  PiCaretDownThin, PiCaretDown, PiCaretDownBold, PiCaretDownFill, PiCaretDownDuotone,
  PiArrowsClockwiseThin, PiArrowsClockwise, PiArrowsClockwiseBold, PiArrowsClockwiseFill, PiArrowsClockwiseDuotone,
  PiPlusThin, PiPlus, PiPlusBold, PiPlusFill, PiPlusDuotone,
  PiSidebarSimpleThin, PiSidebarSimple, PiSidebarSimpleBold, PiSidebarSimpleFill, PiSidebarSimpleDuotone,
  PiSidebarThin, PiSidebar, PiSidebarBold, PiSidebarFill, PiSidebarDuotone,
  PiArrowRightThin, PiArrowRight, PiArrowRightBold, PiArrowRightFill, PiArrowRightDuotone,
  PiChatTextThin, PiChatText, PiChatTextBold, PiChatTextFill, PiChatTextDuotone,
  PiChecksThin, PiChecks, PiChecksBold, PiChecksFill, PiChecksDuotone,
  PiEyeThin, PiEye, PiEyeBold, PiEyeFill, PiEyeDuotone,
  PiWarningCircleThin, PiWarningCircle, PiWarningCircleBold, PiWarningCircleFill, PiWarningCircleDuotone,
  PiWifiSlashThin, PiWifiSlash, PiWifiSlashBold, PiWifiSlashFill, PiWifiSlashDuotone,
  PiLayoutThin, PiLayout, PiLayoutBold, PiLayoutFill, PiLayoutDuotone,
  PiCalendarThin, PiCalendar, PiCalendarBold, PiCalendarFill, PiCalendarDuotone,
  PiTrendUpThin, PiTrendUp, PiTrendUpBold, PiTrendUpFill, PiTrendUpDuotone,
  PiBellRingingThin, PiBellRinging, PiBellRingingBold, PiBellRingingFill, PiBellRingingDuotone,
} from 'react-icons/pi';

import { type IconPackId, isIconPack } from './dashboard-icon-settings';

// One shared observer keeps React glyphs synchronized with the appearance CSS.
const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!observer) {
    observer = new MutationObserver(() => listeners.forEach((notify) => notify()));
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-dashboard-icons'] });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { observer?.disconnect(); observer = undefined; }
  };
}
function getPack(): IconPackId {
  const value = typeof document === 'undefined' ? null : document.body.dataset.dashboardIcons;
  return isIconPack(value) ? value : 'classic';
}
const serverPack = (): IconPackId => 'classic';
type Variants = readonly [IconType, IconType, IconType, IconType, IconType];
function variantFor(pack: IconPackId, variants: Variants) {
  switch (pack) {
    case 'thin': return variants[0];
    case 'rounded': case 'soft': return variants[1];
    case 'bold': case 'gradient': return variants[2];
    case 'solid': return variants[3];
    case 'duotone': return variants[4];
    default: return null;
  }
}
function themedIcon(Original: LucideIcon, variants: Variants) {
  const Component = React.forwardRef<SVGSVGElement, LucideProps & { previewPack?: IconPackId }>(function DashboardGlyph({ previewPack, ...props }, ref) {
    const selected = useSyncExternalStore(subscribe, getPack, serverPack);
    const Alt = variantFor(previewPack ?? selected, variants);
    if (!Alt || ref) return <Original {...props} ref={ref} />;
    const { absoluteStrokeWidth: _absolute, strokeWidth: _strokeWidth, className, ...rest } = props;
    return <Alt {...rest} className={['dashboard-pack-glyph', className].filter(Boolean).join(' ')} />;
  });
  Component.displayName = Original.displayName || 'DashboardGlyph';
  return Component;
}

export const ArrowLeft = themedIcon(LArrowLeft, [PiArrowLeftThin, PiArrowLeft, PiArrowLeftBold, PiArrowLeftFill, PiArrowLeftDuotone]);
export const LayoutDashboard = themedIcon(LLayoutDashboard, [PiSquaresFourThin, PiSquaresFour, PiSquaresFourBold, PiSquaresFourFill, PiSquaresFourDuotone]);
export const BarChart3 = themedIcon(LBarChart3, [PiChartBarThin, PiChartBar, PiChartBarBold, PiChartBarFill, PiChartBarDuotone]);
export const Users = themedIcon(LUsers, [PiUsersThin, PiUsers, PiUsersBold, PiUsersFill, PiUsersDuotone]);
export const Tags = themedIcon(LTags, [PiTagThin, PiTag, PiTagBold, PiTagFill, PiTagDuotone]);
export const Layers = themedIcon(LLayers, [PiStackThin, PiStack, PiStackBold, PiStackFill, PiStackDuotone]);
export const Milestone = themedIcon(LMilestone, [PiPathThin, PiPath, PiPathBold, PiPathFill, PiPathDuotone]);
export const FileText = themedIcon(LFileText, [PiFileTextThin, PiFileText, PiFileTextBold, PiFileTextFill, PiFileTextDuotone]);
export const Send = themedIcon(LSend, [PiPaperPlaneTiltThin, PiPaperPlaneTilt, PiPaperPlaneTiltBold, PiPaperPlaneTiltFill, PiPaperPlaneTiltDuotone]);
export const Clock = themedIcon(LClock, [PiClockThin, PiClock, PiClockBold, PiClockFill, PiClockDuotone]);
export const Zap = themedIcon(LZap, [PiLightningThin, PiLightning, PiLightningBold, PiLightningFill, PiLightningDuotone]);
export const Keyboard = themedIcon(LKeyboard, [PiKeyboardThin, PiKeyboard, PiKeyboardBold, PiKeyboardFill, PiKeyboardDuotone]);
export const ShoppingBag = themedIcon(LShoppingBag, [PiShoppingBagThin, PiShoppingBag, PiShoppingBagBold, PiShoppingBagFill, PiShoppingBagDuotone]);
export const Package = themedIcon(LPackage, [PiPackageThin, PiPackage, PiPackageBold, PiPackageFill, PiPackageDuotone]);
export const Share2 = themedIcon(LShare2, [PiShareNetworkThin, PiShareNetwork, PiShareNetworkBold, PiShareNetworkFill, PiShareNetworkDuotone]);
export const FormInput = themedIcon(LFormInput, [PiTextboxThin, PiTextbox, PiTextboxBold, PiTextboxFill, PiTextboxDuotone]);
export const Link2 = themedIcon(LLink2, [PiLinkThin, PiLink, PiLinkBold, PiLinkFill, PiLinkDuotone]);
export const Phone = themedIcon(LPhone, [PiPhoneThin, PiPhone, PiPhoneBold, PiPhoneFill, PiPhoneDuotone]);
export const UserPlus = themedIcon(LUserPlus, [PiUserPlusThin, PiUserPlus, PiUserPlusBold, PiUserPlusFill, PiUserPlusDuotone]);
export const CreditCard = themedIcon(LCreditCard, [PiCreditCardThin, PiCreditCard, PiCreditCardBold, PiCreditCardFill, PiCreditCardDuotone]);
export const Receipt = themedIcon(LReceipt, [PiReceiptThin, PiReceipt, PiReceiptBold, PiReceiptFill, PiReceiptDuotone]);
export const Settings = themedIcon(LSettings, [PiGearThin, PiGear, PiGearBold, PiGearFill, PiGearDuotone]);
export const Kanban = themedIcon(LKanban, [PiKanbanThin, PiKanban, PiKanbanBold, PiKanbanFill, PiKanbanDuotone]);
export const CalendarCheck = themedIcon(LCalendarCheck, [PiCalendarCheckThin, PiCalendarCheck, PiCalendarCheckBold, PiCalendarCheckFill, PiCalendarCheckDuotone]);
export const Menu = themedIcon(LMenu, [PiListThin, PiList, PiListBold, PiListFill, PiListDuotone]);
export const X = themedIcon(LX, [PiXThin, PiX, PiXBold, PiXFill, PiXDuotone]);
export const LogOut = themedIcon(LLogOut, [PiSignOutThin, PiSignOut, PiSignOutBold, PiSignOutFill, PiSignOutDuotone]);
export const Database = themedIcon(LDatabase, [PiDatabaseThin, PiDatabase, PiDatabaseBold, PiDatabaseFill, PiDatabaseDuotone]);
export const FileDown = themedIcon(LFileDown, [PiFileArrowDownThin, PiFileArrowDown, PiFileArrowDownBold, PiFileArrowDownFill, PiFileArrowDownDuotone]);
export const MessageCircle = themedIcon(LMessageCircle, [PiChatCircleThin, PiChatCircle, PiChatCircleBold, PiChatCircleFill, PiChatCircleDuotone]);
export const ImageIcon = themedIcon(LImageIcon, [PiImageThin, PiImage, PiImageBold, PiImageFill, PiImageDuotone]);
export const Wrench = themedIcon(LWrench, [PiWrenchThin, PiWrench, PiWrenchBold, PiWrenchFill, PiWrenchDuotone]);
export const BookOpen = themedIcon(LBookOpen, [PiBookOpenThin, PiBookOpen, PiBookOpenBold, PiBookOpenFill, PiBookOpenDuotone]);
export const Megaphone = themedIcon(LMegaphone, [PiMegaphoneThin, PiMegaphone, PiMegaphoneBold, PiMegaphoneFill, PiMegaphoneDuotone]);
export const Wallet = themedIcon(LWallet, [PiWalletThin, PiWallet, PiWalletBold, PiWalletFill, PiWalletDuotone]);
export const Palette = themedIcon(LPalette, [PiPaletteThin, PiPalette, PiPaletteBold, PiPaletteFill, PiPaletteDuotone]);
export const Brain = themedIcon(LBrain, [PiBrainThin, PiBrain, PiBrainBold, PiBrainFill, PiBrainDuotone]);
export const Plug = themedIcon(LPlug, [PiPlugThin, PiPlug, PiPlugBold, PiPlugFill, PiPlugDuotone]);
export const Sparkles = themedIcon(LSparkles, [PiSparkleThin, PiSparkle, PiSparkleBold, PiSparkleFill, PiSparkleDuotone]);
export const PiggyBank = themedIcon(LPiggyBank, [PiPiggyBankThin, PiPiggyBank, PiPiggyBankBold, PiPiggyBankFill, PiPiggyBankDuotone]);
export const Shield = themedIcon(LShield, [PiShieldThin, PiShield, PiShieldBold, PiShieldFill, PiShieldDuotone]);
export const Puzzle = themedIcon(LPuzzle, [PiPuzzlePieceThin, PiPuzzlePiece, PiPuzzlePieceBold, PiPuzzlePieceFill, PiPuzzlePieceDuotone]);
export const LifeBuoy = themedIcon(LLifeBuoy, [PiLifebuoyThin, PiLifebuoy, PiLifebuoyBold, PiLifebuoyFill, PiLifebuoyDuotone]);
export const QrCode = themedIcon(LQrCode, [PiQrCodeThin, PiQrCode, PiQrCodeBold, PiQrCodeFill, PiQrCodeDuotone]);
export const History = themedIcon(LHistory, [PiClockCounterClockwiseThin, PiClockCounterClockwise, PiClockCounterClockwiseBold, PiClockCounterClockwiseFill, PiClockCounterClockwiseDuotone]);
export const PhoneCall = themedIcon(LPhoneCall, [PiPhoneCallThin, PiPhoneCall, PiPhoneCallBold, PiPhoneCallFill, PiPhoneCallDuotone]);
export const Paintbrush = themedIcon(LPaintbrush, [PiPaintBrushThin, PiPaintBrush, PiPaintBrushBold, PiPaintBrushFill, PiPaintBrushDuotone]);
export const Store = themedIcon(LStore, [PiStorefrontThin, PiStorefront, PiStorefrontBold, PiStorefrontFill, PiStorefrontDuotone]);
export const List = themedIcon(LList, [PiListThin, PiList, PiListBold, PiListFill, PiListDuotone]);
export const Scale = themedIcon(LScale, [PiScalesThin, PiScales, PiScalesBold, PiScalesFill, PiScalesDuotone]);
export const Stethoscope = themedIcon(LStethoscope, [PiStethoscopeThin, PiStethoscope, PiStethoscopeBold, PiStethoscopeFill, PiStethoscopeDuotone]);
export const ClipboardList = themedIcon(LClipboardList, [PiClipboardTextThin, PiClipboardText, PiClipboardTextBold, PiClipboardTextFill, PiClipboardTextDuotone]);
export const Pill = themedIcon(LPill, [PiPillThin, PiPill, PiPillBold, PiPillFill, PiPillDuotone]);
export const GraduationCap = themedIcon(LGraduationCap, [PiGraduationCapThin, PiGraduationCap, PiGraduationCapBold, PiGraduationCapFill, PiGraduationCapDuotone]);
export const LayoutGrid = themedIcon(LLayoutGrid, [PiGridFourThin, PiGridFour, PiGridFourBold, PiGridFourFill, PiGridFourDuotone]);
export const Building2 = themedIcon(LBuilding2, [PiBuildingsThin, PiBuildings, PiBuildingsBold, PiBuildingsFill, PiBuildingsDuotone]);
export const Briefcase = themedIcon(LBriefcase, [PiBriefcaseThin, PiBriefcase, PiBriefcaseBold, PiBriefcaseFill, PiBriefcaseDuotone]);
export const Hotel = themedIcon(LHotel, [PiBuildingOfficeThin, PiBuildingOffice, PiBuildingOfficeBold, PiBuildingOfficeFill, PiBuildingOfficeDuotone]);
export const Scissors = themedIcon(LScissors, [PiScissorsThin, PiScissors, PiScissorsBold, PiScissorsFill, PiScissorsDuotone]);
export const Plane = themedIcon(LPlane, [PiAirplaneTiltThin, PiAirplaneTilt, PiAirplaneTiltBold, PiAirplaneTiltFill, PiAirplaneTiltDuotone]);
export const Globe = themedIcon(LGlobe, [PiGlobeThin, PiGlobe, PiGlobeBold, PiGlobeFill, PiGlobeDuotone]);
export const Bell = themedIcon(LBell, [PiBellThin, PiBell, PiBellBold, PiBellFill, PiBellDuotone]);
export const Search = themedIcon(LSearch, [PiMagnifyingGlassThin, PiMagnifyingGlass, PiMagnifyingGlassBold, PiMagnifyingGlassFill, PiMagnifyingGlassDuotone]);
export const ChevronDown = themedIcon(LChevronDown, [PiCaretDownThin, PiCaretDown, PiCaretDownBold, PiCaretDownFill, PiCaretDownDuotone]);
export const RefreshCw = themedIcon(LRefreshCw, [PiArrowsClockwiseThin, PiArrowsClockwise, PiArrowsClockwiseBold, PiArrowsClockwiseFill, PiArrowsClockwiseDuotone]);
export const Plus = themedIcon(LPlus, [PiPlusThin, PiPlus, PiPlusBold, PiPlusFill, PiPlusDuotone]);
export const PanelLeftClose = themedIcon(LPanelLeftClose, [PiSidebarSimpleThin, PiSidebarSimple, PiSidebarSimpleBold, PiSidebarSimpleFill, PiSidebarSimpleDuotone]);
export const PanelLeftOpen = themedIcon(LPanelLeftOpen, [PiSidebarThin, PiSidebar, PiSidebarBold, PiSidebarFill, PiSidebarDuotone]);
export const ArrowRight = themedIcon(LArrowRight, [PiArrowRightThin, PiArrowRight, PiArrowRightBold, PiArrowRightFill, PiArrowRightDuotone]);
export const MessageSquare = themedIcon(LMessageSquare, [PiChatTextThin, PiChatText, PiChatTextBold, PiChatTextFill, PiChatTextDuotone]);
export const CheckCheck = themedIcon(LCheckCheck, [PiChecksThin, PiChecks, PiChecksBold, PiChecksFill, PiChecksDuotone]);
export const Eye = themedIcon(LEye, [PiEyeThin, PiEye, PiEyeBold, PiEyeFill, PiEyeDuotone]);
export const AlertCircle = themedIcon(LAlertCircle, [PiWarningCircleThin, PiWarningCircle, PiWarningCircleBold, PiWarningCircleFill, PiWarningCircleDuotone]);
export const WifiOff = themedIcon(LWifiOff, [PiWifiSlashThin, PiWifiSlash, PiWifiSlashBold, PiWifiSlashFill, PiWifiSlashDuotone]);
export const LayoutTemplate = themedIcon(LLayoutTemplate, [PiLayoutThin, PiLayout, PiLayoutBold, PiLayoutFill, PiLayoutDuotone]);
export const Calendar = themedIcon(LCalendar, [PiCalendarThin, PiCalendar, PiCalendarBold, PiCalendarFill, PiCalendarDuotone]);
export const TrendingUp = themedIcon(LTrendingUp, [PiTrendUpThin, PiTrendUp, PiTrendUpBold, PiTrendUpFill, PiTrendUpDuotone]);
export const BellRing = themedIcon(LBellRing, [PiBellRingingThin, PiBellRinging, PiBellRingingBold, PiBellRingingFill, PiBellRingingDuotone]);
