'use client';
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft, LayoutDashboard, BarChart3, Users, Tags, Layers, Milestone,
  FileText, Send, Clock, Zap, Keyboard, ShoppingBag,
  Package, Share2, FormInput, Link2, Phone, UserPlus, CreditCard,
  Receipt, Settings, Kanban, CalendarCheck,
  Menu, X, LogOut, Database, FileDown, MessageCircle, ImageIcon, Wrench, BookOpen,
  Megaphone, Palette, Brain, Plug, Sparkles, PiggyBank, Shield,
  Puzzle, LifeBuoy, QrCode, History, PhoneCall,   Paintbrush, Store, List, Scale, Stethoscope, ClipboardList, Pill, GraduationCap, LayoutGrid,
  Building2, Briefcase, Hotel, Scissors, Plane, Globe,
} from '@/components/layout/DashboardIconPacks';
import { FaWhatsapp, FaInstagram, FaFacebook, FaTelegram, FaEnvelope } from 'react-icons/fa';
import { GATEWAY_LOGOUT_URL, useAuthStore } from '@/stores/authStore';
import { showNavBusy } from '@/stores/busyStore';
import { warmClientDashboard } from '@/lib/clientDashboardCache';
import { displayPersonName } from '@/lib/brand';
import api from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { useDashboardNavigation } from './dashboard-navigation';
import {
  ADMIN_SIDEBAR_COLLAPSED_WIDTH,
  ADMIN_SIDEBAR_WIDTH,
  adminSidebarAsideClass,
  adminSidebarChildItemClass,
  adminSidebarNavItemClass,
} from './admin-sidebar';

type NavGroup = 'main' | 'growth' | 'industry' | 'integrations' | 'system' | 'resources';

const NAV_GROUP_ORDER: NavGroup[] = ['main', 'growth', 'industry', 'integrations', 'system', 'resources'];
const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  main: 'Main Hub',
  growth: 'Growth & Marketing',
  industry: 'Industry',
  integrations: 'Integrations',
  system: 'System',
  resources: 'Help & Resources',
};

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  group?: NavGroup;
  comingSoon?: boolean;
  children?: { label: string; href: string; icon: React.ReactNode }[];
}

function hrefMatches(current: string, href: string): boolean {
  if (current === href) return true;
  const qIdx = href.indexOf('?');
  if (qIdx === -1) {
    return current === href || current.startsWith(`${href}/`);
  }
  const path = href.slice(0, qIdx);
  const [curPath, curQuery = ''] = current.split('?');
  if (curPath !== path) return false;
  const required = new URLSearchParams(href.slice(qIdx + 1));
  const actual = new URLSearchParams(curQuery);
  for (const [k, v] of required.entries()) {
    if (actual.get(k) !== v) return false;
  }
  return true;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, href: '/client/dashboard', group: 'main' },
  {
    label: 'Website',
    icon: <Store className="w-5 h-5" />,
    href: '/client/themes',
    group: 'main',
    children: [
      { label: 'Online Site', href: '/client/themes', icon: <Paintbrush className="w-4 h-4" /> },
      { label: 'AI Landing Page Builder', href: '/client/ai-landing-page', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Media Library', href: '/client/online-store/media-library', icon: <ImageIcon className="w-4 h-4" /> },
      { label: 'Blogs', href: '/client/online-store/blogs', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Pages', href: '/client/online-store/pages', icon: <FileText className="w-4 h-4" /> },
      { label: 'Menus', href: '/client/online-store/menus', icon: <List className="w-4 h-4" /> },
      { label: 'Policies', href: '/client/online-store/policies', icon: <Scale className="w-4 h-4" /> },
      { label: 'Domains', href: '/client/settings/domains', icon: <Globe className="w-4 h-4" /> },
    ],
  },
  { label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, href: '/client/analytics', group: 'growth' },
  {
    label: 'Inbox',
    icon: <MessageCircle className="w-5 h-5" />,
    group: 'main',
    children: [
      { label: 'WhatsApp Inbox', href: '/client/chat?channel=whatsapp', icon: <FaWhatsapp className="w-4 h-4 text-green-600" /> },
      { label: 'WhatsApp QR Inbox', href: '/client/chat?channel=whatsapp_qr', icon: <FaWhatsapp className="w-4 h-4 text-emerald-500" /> },
      { label: 'Instagram Inbox', href: '/client/chat?channel=instagram', icon: <FaInstagram className="w-4 h-4 text-pink-600" /> },
      { label: 'Facebook Inbox', href: '/client/chat?channel=facebook', icon: <FaFacebook className="w-4 h-4 text-blue-600" /> },
      { label: 'Telegram Bot Inbox', href: '/client/chat?channel=telegram', icon: <FaTelegram className="w-4 h-4 text-sky-500" /> },
      { label: 'Personal Telegram Inbox', href: '/client/chat?channel=telegram_personal', icon: <FaTelegram className="w-4 h-4 text-sky-600" /> },
      { label: 'Email Inbox', href: '/client/chat?channel=email', icon: <FaEnvelope className="w-4 h-4 text-[#00896F]" /> },
    ],
  },
  {
    label: 'Campaigns',
    icon: <Send className="w-5 h-5" />,
    group: 'growth',
    children: [
      { label: 'Message Templates', href: '/client/templates', icon: <FileText className="w-4 h-4" /> },
      { label: 'Broadcast', href: '/client/broadcasts', icon: <Send className="w-4 h-4" /> },
      { label: 'Smart Broadcast', href: '/client/smart-broadcast', icon: <Zap className="w-4 h-4" /> },
      { label: 'Drip Campaigns', href: '/client/save-money/drip', icon: <Clock className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Save Money',
    icon: <PiggyBank className="w-5 h-5" />,
    group: 'growth',
    children: [
      { label: 'Preset Templates', href: '/client/save-money/templates', icon: <FileText className="w-4 h-4" /> },
      { label: 'Preset Campaigns', href: '/client/save-money/campaigns', icon: <Send className="w-4 h-4" /> },
      { label: 'Web WhatsApp Campaigns', href: '/client/save-money/qr-campaigns', icon: <QrCode className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Contacts',
    icon: <Users className="w-5 h-5" />,
    group: 'main',
    children: [
      { label: 'Contact Directory', href: '/client/contacts', icon: <Users className="w-4 h-4" /> },
      { label: 'Segments', href: '/client/segments', icon: <Layers className="w-4 h-4" /> },
      { label: 'Labels', href: '/client/tags', icon: <Tags className="w-4 h-4" /> },
      { label: 'Stage/Pipeline', href: '/client/stages', icon: <Milestone className="w-4 h-4" /> },
      { label: 'Data Fields', href: '/client/data-fields', icon: <Database className="w-4 h-4" /> },
      { label: 'Import Logs', href: '/client/import-logs', icon: <FileDown className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Lead CRM',
    icon: <Milestone className="w-5 h-5" />,
    group: 'main',
    children: [
      { label: 'Lead Dashboard', href: '/client/lead-dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Lead Report', href: '/client/call-center', icon: <PhoneCall className="w-4 h-4" /> },
      { label: 'CRM 360', href: '/client/crm', icon: <History className="w-4 h-4" /> },
    ],
  },
  { label: 'Pipeline Board', icon: <Kanban className="w-5 h-5" />, href: '/client/pipelines', group: 'main' },
  {
    label: 'Automation',
    icon: <Zap className="w-5 h-5" />,
    group: 'growth',
    children: [
      { label: 'Automation Flows', href: '/client/automations', icon: <Zap className="w-4 h-4" /> },
      { label: 'Bulk AI Calls', href: '/client/bulk-calls', icon: <Phone className="w-4 h-4" /> },
      { label: 'Bot Flow Builder', href: '/client/bot-flows', icon: <Zap className="w-4 h-4" /> },
      { label: 'AI Follow-ups', href: '/client/followups', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Flow Builder', href: '/client/automations/flows', icon: <Zap className="w-4 h-4" /> },
      { label: 'Quick Replies', href: '/client/quick-replies', icon: <MessageCircle className="w-4 h-4" /> },
      { label: 'Keyword Triggers', href: '/client/keywords', icon: <Keyboard className="w-4 h-4" /> },
      { label: 'Appointments', href: '/client/appointments', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Tickets', href: '/client/tickets', icon: <MessageCircle className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Clinic',
    icon: <Stethoscope className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'OPD Queue', href: '/client/clinic/queue', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Consult', href: '/client/clinic/consult', icon: <Pill className="w-4 h-4" /> },
      { label: 'Doctors', href: '/client/clinic/doctors', icon: <Stethoscope className="w-4 h-4" /> },
      { label: 'Patients', href: '/client/clinic/patients', icon: <Users className="w-4 h-4" /> },
      { label: 'Calendar', href: '/client/clinic/calendar', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Clinic Settings', href: '/client/clinic/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Edtech',
    icon: <GraduationCap className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Institute', href: '/client/edtech/overview', icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: 'Courses', href: '/client/edtech/courses', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Batches', href: '/client/edtech/batches', icon: <Layers className="w-4 h-4" /> },
      { label: 'Students', href: '/client/edtech/students', icon: <Users className="w-4 h-4" /> },
      { label: 'Teachers', href: '/client/edtech/teachers', icon: <GraduationCap className="w-4 h-4" /> },
      { label: 'Attendance', href: '/client/edtech/attendance', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Edtech Settings', href: '/client/edtech/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Real Estate',
    icon: <Building2 className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/real-estate', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Properties', href: '/client/real-estate/properties', icon: <Building2 className="w-4 h-4" /> },
      { label: 'Leads & Enquiries', href: '/client/real-estate/enquiries', icon: <Users className="w-4 h-4" /> },
      { label: 'Site Visits', href: '/client/real-estate/site-visits', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Clients', href: '/client/real-estate/clients', icon: <Users className="w-4 h-4" /> },
      { label: 'Deals & Transactions', href: '/client/real-estate/deals', icon: <CreditCard className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Agency',
    icon: <Briefcase className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/agency', icon: <Briefcase className="w-4 h-4" /> },
      { label: 'Clients', href: '/client/agency/clients', icon: <Users className="w-4 h-4" /> },
      { label: 'Projects', href: '/client/agency/projects', icon: <Layers className="w-4 h-4" /> },
      { label: 'Tasks & Deliverables', href: '/client/agency/tasks', icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Team', href: '/client/teams', icon: <Users className="w-4 h-4" /> },
      { label: 'Proposals & Contracts', href: '/client/agency/proposals', icon: <FileText className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Legal',
    icon: <Scale className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/legal', icon: <Scale className="w-4 h-4" /> },
      { label: 'Clients', href: '/client/legal/clients', icon: <Users className="w-4 h-4" /> },
      { label: 'Matters & Cases', href: '/client/legal/matters', icon: <FileText className="w-4 h-4" /> },
      { label: 'Hearings & Deadlines', href: '/client/legal/hearings', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Documents', href: '/client/legal/documents', icon: <FileText className="w-4 h-4" /> },
      { label: 'Billing & Invoices', href: '/client/invoices', icon: <Receipt className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Hospitality',
    icon: <Hotel className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/hospitality', icon: <Hotel className="w-4 h-4" /> },
      { label: 'Reservations & Bookings', href: '/client/hospitality/reservations', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Guests', href: '/client/hospitality/guests', icon: <Users className="w-4 h-4" /> },
      { label: 'Rooms & Availability', href: '/client/hospitality/rooms', icon: <Hotel className="w-4 h-4" /> },
      { label: 'Services', href: '/client/hospitality/services', icon: <ShoppingBag className="w-4 h-4" /> },
      { label: 'Hospitality Settings', href: '/client/hospitality/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Salon & Spa',
    icon: <Scissors className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/salon', icon: <Scissors className="w-4 h-4" /> },
      { label: 'Appointments', href: '/client/salon/bookings', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Services & Pricing', href: '/client/salon/services', icon: <Scissors className="w-4 h-4" /> },
      { label: 'Staff', href: '/client/salon/staff', icon: <Users className="w-4 h-4" /> },
      { label: 'Customers', href: '/client/salon/customers', icon: <Users className="w-4 h-4" /> },
      { label: 'Salon Settings', href: '/client/salon/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Service Business',
    icon: <Wrench className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/service-business', icon: <Wrench className="w-4 h-4" /> },
      { label: 'Services', href: '/client/service-business/services', icon: <ShoppingBag className="w-4 h-4" /> },
      { label: 'Bookings', href: '/client/service-business/bookings', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Customers', href: '/client/service-business/customers', icon: <Users className="w-4 h-4" /> },
      { label: 'Team', href: '/client/teams', icon: <Users className="w-4 h-4" /> },
      { label: 'Business Settings', href: '/client/service-business/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Tour & Travel',
    icon: <Plane className="w-5 h-5" />,
    group: 'industry',
    children: [
      { label: 'Overview', href: '/client/travel', icon: <Plane className="w-4 h-4" /> },
      { label: 'Tour Packages', href: '/client/travel/packages', icon: <Package className="w-4 h-4" /> },
      { label: 'Bookings', href: '/client/travel/bookings', icon: <CalendarCheck className="w-4 h-4" /> },
      { label: 'Travellers', href: '/client/travel/travellers', icon: <Users className="w-4 h-4" /> },
      { label: 'Enquiries', href: '/client/travel/enquiries', icon: <MessageCircle className="w-4 h-4" /> },
      { label: 'Travel Settings', href: '/client/travel/settings', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Leads & Commerce',
    icon: <ShoppingBag className="w-5 h-5" />,
    group: 'growth',
    children: [
      { label: 'All Leads', href: '/client/leads', icon: <FormInput className="w-4 h-4" /> },
      { label: 'Lead Gen Forms', href: '/client/forms', icon: <FormInput className="w-4 h-4" /> },
      { label: 'Facebook Leads', href: '/client/facebook-leads', icon: <Share2 className="w-4 h-4" /> },
      { label: 'Product Catalogs', href: '/client/catalogs', icon: <ShoppingBag className="w-4 h-4" /> },
      { label: 'Order Management', href: '/client/orders', icon: <Package className="w-4 h-4" /> },
      { label: 'Short Links', href: '/client/short-links', icon: <Link2 className="w-4 h-4" /> },
    ],
  },
  {
    label: 'Channels',
    icon: <Plug className="w-5 h-5" />,
    group: 'growth',
    children: [
      { label: 'Channel Config', href: '/client/channels', icon: <Plug className="w-4 h-4" /> },
      { label: 'WhatsApp Settings', href: '/client/whatsapp', icon: <FaWhatsapp className="w-4 h-4 text-green-600" /> },
    ],
  },
  {
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    group: 'system',
    children: [
      { label: 'Organization Teams', href: '/client/teams', icon: <Users className="w-4 h-4" /> },
      { label: 'Agents', href: '/client/agents', icon: <UserPlus className="w-4 h-4" /> },
      { label: 'Chat Appearance', href: '/client/chat-appearance', icon: <Palette className="w-4 h-4" /> },
      { label: 'AI Settings', href: '/client/ai-settings', icon: <Brain className="w-4 h-4" /> },
      { label: 'AI Calling Settings', href: '/client/ai-calling', icon: <Phone className="w-4 h-4" /> },
      { label: 'Knowledge Base', href: '/client/knowledge-base', icon: <BookOpen className="w-4 h-4" /> },
      { label: 'Audit Log', href: '/client/audit-log', icon: <Shield className="w-4 h-4" /> },
      { label: 'Domains', href: '/client/settings/domains', icon: <Globe className="w-4 h-4" /> },
      { label: 'Business Settings', href: '/client/settings', icon: <Wrench className="w-4 h-4" /> },
    ],
  },
  { label: 'Integrations', icon: <Puzzle className="w-5 h-5" />, href: '/client/integrations', group: 'integrations' },
  {
    label: 'Subscription & Plans',
    icon: <CreditCard className="w-5 h-5" />,
    group: 'system',
    children: [
      { label: 'Subscription Plans', href: '/client/subscriptions', icon: <Sparkles className="w-4 h-4" /> },
      { label: 'Transactions', href: '/client/transactions', icon: <Receipt className="w-4 h-4" /> },
      { label: 'Invoices', href: '/client/invoices', icon: <FileText className="w-4 h-4" /> },
    ],
  },
  { label: 'CTWA Ads', icon: <Megaphone className="w-5 h-5" />, href: '/client/ctwa-ads', group: 'growth', comingSoon: true },
  { label: 'Instagram Auto DM', icon: <FaInstagram className="w-5 h-5 text-pink-600" />, href: '/client/instagram-auto-dm', group: 'growth' },
  { label: 'Choose your business', icon: <Briefcase className="w-5 h-5" />, href: '/client/choose-business', group: 'resources' },

  { label: 'Support', icon: <LifeBuoy className="w-5 h-5" />, href: '/client/support', group: 'resources' },
  { label: 'User Guide', icon: <BookOpen className="w-5 h-5" />, href: '/client/user-guide', group: 'resources' },
];

// Client route -> admin feature-control key (admin can switch these off per client)
const ADMIN_FEATURE_MAP: Record<string, string> = {
  '/client/chat?channel=whatsapp': 'chat',
  '/client/chat?channel=whatsapp_qr': 'whatsappQr',
  '/client/chat?channel=instagram': 'inboxInstagram',
  '/client/chat?channel=facebook': 'inboxFacebook',
  '/client/chat?channel=telegram': 'inboxTelegram',
  '/client/chat?channel=telegram_personal': 'inboxTelegram',
  '/client/chat?channel=email': 'inboxEmail',
  '/client/contacts': 'contacts',
  '/client/segments': 'segments',
  '/client/tags': 'tags',
  '/client/data-fields': 'dataFields',
  '/client/import-logs': 'importLogs',
  '/client/badges': 'badges',
  '/client/save-money/templates': 'presetTemplates',
  '/client/save-money/campaigns': 'presetCampaigns',
  '/client/save-money/qr-campaigns': 'qrCampaigns',
  '/client/tickets': 'tickets',
  '/client/predefined-actions': 'predefinedActions',
  '/client/response-resources': 'responseResources',
  '/client/online-store/media-library': 'mediaLibrary',
  '/client/online-store': 'onlineStore',
  '/client/themes': 'onlineStore',
  '/client/online-store/blogs': 'onlineStore',
  '/client/online-store/pages': 'onlineStore',
  '/client/online-store/menus': 'onlineStore',
  '/client/online-store/policies': 'onlineStore',
  '/client/media-library': 'mediaLibrary',
  '/client/instagram-auto-dm': 'igAutoDm',
  '/client/chat-appearance': 'chatAppearance',
  '/client/audit-log': 'auditLog',
  '/client/templates': 'templates',
  '/client/broadcasts': 'broadcasts',
  '/client/smart-broadcast': 'smartBroadcast',
  '/client/save-money/drip': 'drips',
  '/client/followups': 'followups',
  '/client/bot-flows': 'botFlows',
  '/client/automations': 'automations',
  '/client/automations/flows': 'automations',
  '/client/quick-replies': 'quickReplies',
  '/client/keywords': 'keywords',
  '/client/appointments': 'appointments',
  '/client/clinic/queue': 'clinic',
  '/client/clinic/consult': 'clinic',
  '/client/clinic/doctors': 'clinic',
  '/client/clinic/patients': 'clinic',
  '/client/clinic/calendar': 'clinic',
  '/client/clinic/settings': 'clinic',
  '/client/edtech': 'edtech',
  '/client/edtech/overview': 'edtech',
  '/client/edtech/courses': 'edtech',
  '/client/edtech/batches': 'edtech',
  '/client/edtech/students': 'edtech',
  '/client/edtech/teachers': 'edtech',
  '/client/edtech/attendance': 'edtech',
  '/client/edtech/settings': 'edtech',
  '/client/real-estate': 'realEstate',
  '/client/real-estate/properties': 'realEstate',
  '/client/real-estate/enquiries': 'realEstate',
  '/client/real-estate/site-visits': 'realEstate',
  '/client/real-estate/clients': 'realEstate',
  '/client/real-estate/deals': 'realEstate',
  '/client/agency': 'agency',
  '/client/agency/clients': 'agency',
  '/client/agency/projects': 'agency',
  '/client/agency/tasks': 'agency',
  '/client/agency/proposals': 'agency',
  '/client/legal': 'legal',
  '/client/legal/clients': 'legal',
  '/client/legal/matters': 'legal',
  '/client/legal/hearings': 'legal',
  '/client/legal/documents': 'legal',
  '/client/hospitality': 'hospitality',
  '/client/hospitality/reservations': 'hospitality',
  '/client/hospitality/guests': 'hospitality',
  '/client/hospitality/rooms': 'hospitality',
  '/client/hospitality/services': 'hospitality',
  '/client/hospitality/settings': 'hospitality',
  '/client/salon': 'salon',
  '/client/salon/bookings': 'salon',
  '/client/salon/services': 'salon',
  '/client/salon/staff': 'salon',
  '/client/salon/customers': 'salon',
  '/client/salon/settings': 'salon',
  '/client/service-business': 'serviceBusiness',
  '/client/service-business/services': 'serviceBusiness',
  '/client/service-business/bookings': 'serviceBusiness',
  '/client/service-business/customers': 'serviceBusiness',
  '/client/service-business/settings': 'serviceBusiness',
  '/client/travel': 'travel',
  '/client/travel/packages': 'travel',
  '/client/travel/bookings': 'travel',
  '/client/travel/travellers': 'travel',
  '/client/travel/enquiries': 'travel',
  '/client/travel/settings': 'travel',
  '/client/events': 'events',
  '/client/leads': 'leads',
  '/client/forms': 'forms',
  '/client/facebook-leads': 'leads',
  '/client/catalogs': 'ecommerce',
  '/client/orders': 'ecommerce',
  '/client/short-links': 'shortLinks',
  '/client/pipelines': 'crm',
  '/client/crm': 'crm',
  '/client/call-center': 'crm',
  '/client/lead-dashboard': 'crm',
  '/client/analytics': 'analytics',
  '/client/teams': 'teams',
  '/client/agents': 'teams',
  '/client/integrations': 'integrations',
  '/client/ai-settings': 'aiChatbot',
  '/client/ai-calling': 'aiCalling',
  '/client/bulk-calls': 'aiCalling',
  '/client/knowledge-base': 'knowledgeBase',
  '/client/ctwa-ads': 'ctwaAds',
};

// Gateway onboarding module id for each sidebar section. Sections not listed stay visible.
const SECTION_MODULE: Record<string, string> = {
  Analytics: 'analytics',
  Inbox: 'inbox',
  Campaigns: 'campaigns',
  'Save Money': 'saveMoney',
  Contacts: 'contacts',
  'Lead CRM': 'leadCrm',
  'Pipeline Board': 'pipeline',
  Automation: 'automation',
  Clinic: 'clinic',
  Edtech: 'edtech',
  'Real Estate': 'realEstate',
  Agency: 'agency',
  Legal: 'legal',
  Hospitality: 'hospitality',
  'Salon & Spa': 'salon',
  'Service Business': 'serviceBusiness',
  'Tour & Travel': 'travel',
  'Leads & Commerce': 'commerce',
  'Website': 'websiteBuilder',
  Channels: 'channels',
  Settings: 'settings',
  'Subscription & Plans': 'billing',
  'CTWA Ads': 'ctwaAds',
  'Instagram Auto DM': 'igAutoDm',
};

// Section label -> permission module key (granular agent permissions)
export const MODULE_KEY_MAP: Record<string, string> = {
  'Dashboard': 'dashboard',
  'Analytics': 'analytics',
  'Inbox': 'inbox',
  'Contacts': 'contacts',
  'Lead CRM': 'pipelines',
  'CRM 360': 'pipelines',
  'Calling Center': 'pipelines',
  'Pipeline Board': 'pipelines',
  'Campaigns': 'campaigns',
  'Save Money': 'campaigns',
  'Automation': 'automation',
  'Clinic': 'clinic',
  'Edtech': 'edtech',
  'Real Estate': 'realEstate',
  'Agency': 'agency',
  'Legal': 'legal',
  'Hospitality': 'hospitality',
  'Salon & Spa': 'salon',
  'Service Business': 'serviceBusiness',
  'Tour & Travel': 'travel',
  'Leads & Commerce': 'commerce',
  'Channels': 'channels',
  'Settings': 'settings',
  'Subscription & Plans': 'billing',
  'Media Library': 'media',
  'CTWA Ads': 'campaigns',
  'Integrations': 'settings',
};

// Permission tree for the agent Permissions modal: each grantable section with
// its module key and sub-pages (by href). Granting the module key unlocks the
// whole section; granting individual child hrefs unlocks only those sub-pages.
export const PERMISSION_TREE = navItems
  .filter(s => MODULE_KEY_MAP[s.label])
  .map(s => ({
    label: s.label,
    moduleKey: MODULE_KEY_MAP[s.label],
    children: (s.children || []).map(c => ({ label: c.label, href: c.href })),
  }));

// Sector modules are locked to the matching industry — the backend derives the
// feature flag from featureOverrides.industry, so treat these as visible when the
// flag is on even if the stored selectedModules list predates the sector catalog.
const SECTOR_MODULE_IDS = new Set(['clinic', 'edtech', 'realEstate', 'agency', 'legal', 'hospitality', 'salon', 'serviceBusiness', 'travel']);

const ALWAYS_ON_SECTIONS = new Set([
  'Dashboard',
  'Website',
  'Settings',
  'Subscription & Plans',
  'Choose your business',
  'Choose your services',
  'Support',
  'User Guide',
]);

export default function ClientSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  // Warm every nav route's bundle so sidebar clicks commit instantly.
  useEffect(() => {
    const hrefs = new Set<string>();
    navItems.forEach((section) => {
      if (section.href) hrefs.add(section.href);
      section.children?.forEach((child) => { if (child.href) hrefs.add(child.href); });
    });
    hrefs.forEach((href) => router.prefetch(href));
  }, [router]);
  // Avoid useSearchParams() here — it suspends this tree under <Suspense fallback={null}>
  // and remounts the rail on every navigation (which felt like "sidebar died").
  const [search, setSearch] = useState('');
  useEffect(() => {
    const sync = () => setSearch(window.location.search || '');
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [pathname]);
  const currentHref = pathname + search;

  const { logout, user, features, isLoading: authLoading, isAuthenticated } = useAuthStore();
  const [position] = useDashboardNavigation(user?._id);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  // Wrappers stay open independently — several groups can be expanded at once.
  const [expandedGroups, setExpandedGroups] = useState<NavGroup[]>(NAV_GROUP_ORDER);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => { setPortalReady(true); }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('clientSidebarOpen');
      if (saved === '0') setDesktopOpen(false);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const w = position==='bottom' ? '0px' : desktopOpen ? `${ADMIN_SIDEBAR_WIDTH}px` : `${ADMIN_SIDEBAR_COLLAPSED_WIDTH}px`;
    document.documentElement.style.setProperty('--client-sidebar-w', w);
  }, [desktopOpen,position]);
  useEffect(()=>{document.body.dataset.dashboardNavigation=position;setMobileOpen(false);return ()=>{delete document.body.dataset.dashboardNavigation;};},[position]);
  useEffect(()=>{if(!mobileOpen)return;const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setMobileOpen(false);};window.addEventListener('keydown',onKey);return ()=>window.removeEventListener('keydown',onKey);},[mobileOpen]);

  const toggleDesktop = useCallback(() => {
    setDesktopOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('clientSidebarOpen', next ? '1' : '0');
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent('client-sidebar-toggle', { detail: { open: next } }));
      return next;
    });
  }, []);

  useEffect(() => {
    const onToggle = (e: Event) => {
      const open = (e as CustomEvent<{ open?: boolean }>).detail?.open;
      if (typeof open === 'boolean') {
        setDesktopOpen(open);
        try {
          localStorage.setItem('clientSidebarOpen', open ? '1' : '0');
        } catch {
          /* ignore */
        }
      } else {
        toggleDesktop();
      }
    };
    window.addEventListener('client-sidebar-toggle', onToggle as EventListener);
    return () => window.removeEventListener('client-sidebar-toggle', onToggle as EventListener);
  }, [toggleDesktop]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const { t } = useI18n();
  const [isImpersonating, setIsImpersonating] = useState(false);
  useEffect(() => { setIsImpersonating(!!localStorage.getItem('adminToken')); }, []);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    // Wait for auth/features; chat disabled for this store — skip the poll entirely.
    if (authLoading || !isAuthenticated || features.chat === false) return;
    let t: ReturnType<typeof setInterval> | null = null;
    const loadUnread = () => api.get('/conversations/unread-counts')
      .then(r => setUnreadCounts(r.data.data || {}))
      .catch((err) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401 || status === 403) {
          // Feature not enabled — stop polling instead of spamming 403s.
          if (t) clearInterval(t);
          window.removeEventListener('focus', loadUnread);
        }
      });
    loadUnread();
    t = setInterval(loadUnread, 30000);
    window.addEventListener('focus', loadUnread);
    return () => { if (t) clearInterval(t); window.removeEventListener('focus', loadUnread); };
  }, [features, authLoading, isAuthenticated]);

  const unreadForHref = (href: string) => {
    const m = href.match(/[?&]channel=([a-z_]+)/);
    return m ? unreadCounts[m[1]] || 0 : 0;
  };

  // TESTING: non-sector nav options are all shown regardless of the plan
  // feature map. Industry sections still gate on the chosen sector
  // (SECTOR_MODULE_IDS) — restore ADMIN_FEATURE_MAP checks when testing is done.
  const itemVisible = (_href: string) => true;
  const unlockedNav = useMemo(() => navItems.map(section => ({
    ...section,
    children: (section.children || []).filter(item => itemVisible(item.href)),
  })).filter(section => {
    if (section.href) return itemVisible(section.href);
    return (section.children || []).length > 0;
  }), []);

  const selectedModules = (user as unknown as { featureOverrides?: { selectedModules?: string[] } })?.featureOverrides?.selectedModules;
  const moduleNav = useMemo(() => unlockedNav.filter((section) => {
    // Sector sections only show for the chosen industry (backend derives the flag).
    const moduleId = SECTION_MODULE[section.label];
    if (moduleId && SECTOR_MODULE_IDS.has(moduleId)) return features[moduleId] === true;
    return true;
  }), [unlockedNav, features]);

  // Granular agent permissions: when an agent has module permissions set,
  // only the allowed modules are shown
  const perms = (user as unknown as { permissions?: string[] })?.permissions || [];
  const allowedCh = (user as unknown as { allowedChannels?: string[] })?.allowedChannels || [];
  const filteredNav = useMemo(() => {
    const permNav = (user?.role === 'agent' && perms.length > 0)
      ? moduleNav
          .filter(section => {
            const key = MODULE_KEY_MAP[section.label];
            if (!key) return true;
            if (perms.includes(key)) return true;
            return (section.children || []).some(c => perms.includes(c.href));
          })
          .map(section => {
            const key = MODULE_KEY_MAP[section.label];
            if (!key || perms.includes(key) || !section.children) return section;
            return { ...section, children: section.children.filter(c => perms.includes(c.href)) };
          })
      : moduleNav;

    let next = permNav;
    if (user?.role === 'agent' && allowedCh.length > 0) {
      next = permNav.map(section => section.label !== 'Inbox' ? section : {
        ...section,
        children: (section.children || []).filter(item => {
          const m = item.href.match(/channel=([a-z_]+)/);
          return !m || allowedCh.includes(m[1]);
        }),
      }).filter(section => section.href ? true : (section.children || []).length > 0);
    }
    const staffType = (user as unknown as { staffType?: string })?.staffType;
    if (staffType === 'doctor') {
      return next
        .filter((section) => section.label === 'Clinic')
        .map((section) => ({
          ...section,
          children: (section.children || []).filter((c) =>
            !['/client/clinic/doctors', '/client/clinic/settings'].includes(c.href)
          ),
        }));
    }
    if (staffType === 'teacher') {
      return next
        .filter((section) => section.label === 'Edtech')
        .map((section) => ({
          ...section,
          children: (section.children || []).filter((c) =>
            !['/client/edtech/teachers', '/client/edtech/settings', '/client/edtech/courses'].includes(c.href)
          ),
        }));
    }
    if (staffType === 'receptionist') {
      return next
        .filter((section) => section.label === 'Clinic' || section.label === 'Contacts' || section.label === 'Automation')
        .map((section) => {
          if (section.label === 'Automation') {
            return { ...section, children: (section.children || []).filter((c) => c.href === '/client/appointments') };
          }
          if (section.label === 'Clinic') {
            return { ...section, children: (section.children || []).filter((c) => c.href !== '/client/clinic/settings') };
          }
          return section;
        })
        .filter((section) => section.href ? true : (section.children || []).length > 0);
    }
    return next;
  }, [moduleNav, user?.role, perms, allowedCh, user]);

  const groupedNav = useMemo(() => {
    const buckets = new Map<NavGroup, NavItem[]>();
    for (const section of filteredNav) {
      const g = section.group || 'system';
      const list = buckets.get(g) || [];
      list.push(section);
      buckets.set(g, list);
    }
    return NAV_GROUP_ORDER.filter((g) => buckets.has(g)).map((g) => ({
      group: g,
      label: NAV_GROUP_LABELS[g],
      items: buckets.get(g) as NavItem[],
    }));
  }, [filteredNav]);

  // Auto-open the group containing the active page; everything else stays collapsed.
  const activeGroup = useMemo(() => {
    for (const { group, items } of groupedNav) {
      const hit = items.some(
        (sec) =>
          (sec.href ? hrefMatches(currentHref, sec.href) : false) ||
          (sec.children || []).some((c) => hrefMatches(currentHref, c.href))
      );
      if (hit) return group;
    }
    return null;
  }, [groupedNav, currentHref]);

  useEffect(() => {
    if (!activeGroup) return;
    setExpandedGroups((prev) => (prev.includes(activeGroup) ? prev : [...prev, activeGroup]));
  }, [activeGroup]);

  // Stable key so we only expand when the active section actually changes —
  // previously a fresh array every render caused setState → re-render forever
  // after the first navigation into a nested page (sidebar looked "dead").
  const defaultExpandedKey = useMemo(
    () => filteredNav
      .filter((sec) =>
        (sec.href ? hrefMatches(currentHref, sec.href) : false) ||
        sec.children?.some((c) => hrefMatches(currentHref, c.href))
      )
      .map((sec) => sec.label)
      .join('\0'),
    [filteredNav, currentHref]
  );

  useEffect(() => {
    if (!defaultExpandedKey) return;
    const labels = defaultExpandedKey.split('\0').filter(Boolean);
    setExpandedSections(labels.slice(0, 1));
  }, [defaultExpandedKey]);

  const toggleSection = useCallback((label: string) => {
    // Accordion: opening one section closes all the others.
    setExpandedSections((prev) => (prev.includes(label) ? [] : [label]));
  }, []);

  const isSectionOpen = useCallback(
    (label: string) => expandedSections.includes(label),
    [expandedSections]
  );

  const toggleGroup = useCallback((group: NavGroup) => {
    // Wrappers toggle independently — opening one keeps the others open.
    setExpandedGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  }, []);

  const isGroupOpen = useCallback(
    (group: NavGroup) => expandedGroups.includes(group),
    [expandedGroups]
  );

  // Full-bleed pages (chat / WhatsApp inbox etc.) auto-collapse the desktop rail.
  const wasImmersiveRef = useRef(false);
  useEffect(() => {
    const immersive =
      pathname.startsWith('/client/chat') ||
      pathname.startsWith('/client/bot-flows') ||
      pathname.startsWith('/client/automations/flows');

    const setOpen = (open: boolean) => {
      setDesktopOpen(open);
      try {
        localStorage.setItem('clientSidebarOpen', open ? '1' : '0');
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent('client-sidebar-toggle', { detail: { open } }));
    };

    if (immersive) {
      wasImmersiveRef.current = true;
      setOpen(false);
      return;
    }

    if (wasImmersiveRef.current) {
      wasImmersiveRef.current = false;
      setOpen(true);
    }
  }, [pathname]);

  const collapsed = position !== 'bottom' && !mobileOpen && !desktopOpen;

  const expandSidebar = useCallback(() => {
    setDesktopOpen(true);
    try {
      localStorage.setItem('clientSidebarOpen', '1');
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent('client-sidebar-toggle', { detail: { open: true } }));
  }, []);

  const sidebar = (
    <div
      className={`dashboard-sidebar-content flex h-full flex-col transition-[width] duration-300 ease-in-out ${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      }`}
    >
      <nav className="flex-1 overflow-y-auto overflow-x-hidden">
        <ul className={`m-0 list-none space-y-0.5 ${collapsed ? 'p-1.5' : 'p-2.5'}`}>
          {groupedNav.map(({ group, label: groupLabel, items }) => {
            const groupOpen = collapsed || isGroupOpen(group);
            return (
            <React.Fragment key={group}>
              {!collapsed && (
                <li className="mt-1.5 first:mt-0">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className={`flex w-full select-none items-center justify-between gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                      groupOpen ? 'text-[#0f3d2e]' : 'text-[#8a9a93] hover:text-[#0f3d2e]'
                    }`}
                  >
                    <span>{groupLabel}</span>
                  </button>
                </li>
              )}
              <div
                className={
                  collapsed
                    ? 'contents'
                    : `overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                        groupOpen
                          ? 'max-h-[2500px] opacity-100'
                          : 'pointer-events-none max-h-0 opacity-0'
                      }`
                }
              >
              {items.map((section) => {
            const hasKids = !!section.children?.length;
            const openSection = !collapsed && isSectionOpen(section.label);
            const leafActive = section.href ? hrefMatches(currentHref, section.href) : false;

            const activeChildIndex = hasKids
              ? (section.children || []).findIndex((c) => hrefMatches(currentHref, c.href))
              : -1;
            const sectionActive = leafActive || activeChildIndex >= 0;

            const lineHeight =
              hasKids && openSection && activeChildIndex >= 0
                ? 40 + 28 * (activeChildIndex + 1)
                : 0;

            return (
              <li key={section.label} className="relative mb-0.5">
                {hasKids && openSection && lineHeight > 0 && (
                  <div
                    className="absolute left-[10px] top-0 z-0 w-0.5 rounded-full bg-[#b7e4c0]"
                    style={{ height: `${lineHeight}px` }}
                    aria-hidden
                  />
                )}

                {section.href && !hasKids ? (
                  section.comingSoon ? (
                    <div
                      title={`${t(section.label)} — Coming soon`}
                      className={`${adminSidebarNavItemClass(false, collapsed)} cursor-not-allowed opacity-60`}
                    >
                      <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{section.icon}</span>
                      {!collapsed && <span className="flex-1">{t(section.label)}</span>}
                      {!collapsed && (
                        <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-amber-700">
                          Soon
                        </span>
                      )}
                    </div>
                  ) : (
                  <Link
                    href={section.href}
                    title={t(section.label)}
                    onMouseEnter={section.href === '/client/dashboard' ? warmClientDashboard : undefined}
                    onFocus={section.href === '/client/dashboard' ? warmClientDashboard : undefined}
                    onClick={() => {
                      showNavBusy(section.href);
                      closeMobile();
                      setSearch('');
                    }}
                    className={adminSidebarNavItemClass(leafActive, collapsed)}
                  >
                    <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{section.icon}</span>
                    {!collapsed && <span className="flex-1">{t(section.label)}</span>}
                  </Link>
                  )
                ) : (
                  <>
                    {section.href ? (
                      <div className={`flex items-center ${collapsed ? '' : 'gap-0.5'}`}>
                        <Link
                          href={section.href}
                          title={t(section.label)}
                          onClick={() => {
                            showNavBusy(section.href);
                            closeMobile();
                            setSearch('');
                            if (collapsed) {
                              expandSidebar();
                              if (!isSectionOpen(section.label)) toggleSection(section.label);
                            } else if (!openSection) {
                              toggleSection(section.label);
                            }
                          }}
                          className={`${adminSidebarNavItemClass(
                            sectionActive,
                            collapsed
                          )} min-w-0 flex-1`}
                        >
                          <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{section.icon}</span>
                          {!collapsed && <span className="flex-1">{t(section.label)}</span>}
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        title={t(section.label)}
                        onClick={() => {
                          if (collapsed) {
                            expandSidebar();
                            if (!isSectionOpen(section.label)) toggleSection(section.label);
                          } else {
                            toggleSection(section.label);
                          }
                        }}
                        className={adminSidebarNavItemClass(sectionActive, collapsed)}
                      >
                        <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{section.icon}</span>
                        {!collapsed && <span className="flex-1">{t(section.label)}</span>}
                      </button>
                    )}

                    {!collapsed && (
                      <div
                        className={`relative overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
                          openSection
                            ? 'max-h-[2000px] opacity-100'
                            : 'pointer-events-none max-h-0 opacity-0'
                        }`}
                      >
                        <ul className="relative z-10 m-0 list-none">
                          {section.children?.map((item) => {
                            const childActive = hrefMatches(currentHref, item.href);
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  onClick={() => {
                                    showNavBusy(item.href);
                                    closeMobile();
                                    const q = item.href.includes('?')
                                      ? item.href.slice(item.href.indexOf('?'))
                                      : '';
                                    setSearch(q);
                                  }}
                                  className={adminSidebarChildItemClass(childActive)}
                                >
                                  <span className="shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">
                                    {item.icon}
                                  </span>
                                  <span className="flex-1">{t(item.label)}</span>
                                  {unreadForHref(item.href) > 0 && (
                                    <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#111827] px-1 text-[10px] font-semibold text-white">
                                      {unreadForHref(item.href) > 99
                                        ? '99+'
                                        : unreadForHref(item.href)}
                                    </span>
                                  )}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
              })}
              </div>
            </React.Fragment>
            );
          })}
        </ul>
      </nav>

      {isImpersonating && (
        <div className="border-t border-admin-border px-2 py-2">
          <button
            type="button"
            title="Back to Admin"
            onClick={() => {
              const at = localStorage.getItem('adminToken');
              if (at) {
                localStorage.setItem('token', at);
                localStorage.removeItem('adminToken');
                window.location.href = '/admin/dashboard';
              }
            }}
            className={`${adminSidebarNavItemClass(false, collapsed)} bg-admin-surface`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Back to Admin</span>}
          </button>
        </div>
      )}

      <div className={`mt-auto space-y-2 border-t border-[#e8efe9] py-3 ${collapsed ? 'px-1.5' : 'px-2'}`}>
        <div className={`flex items-center ${collapsed ? 'flex-col gap-1' : 'gap-2'}`}>
          <Link
            href="/client/settings"
            onClick={() => {
              showNavBusy('/client/settings');
              closeMobile();
            }}
            className={`${adminSidebarNavItemClass(
              pathname.startsWith('/client/settings'),
              collapsed
            )} ${collapsed ? '' : 'min-w-0 flex-1 !py-1.5'}`}
            title="My Profile"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d4f4d8] text-xs font-semibold text-[#0f3d2e]">
              {(displayPersonName(user?.name) || 'U').charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium leading-tight text-[#101828]">
                  {displayPersonName(user?.name) || 'User'}
                </p>
                <p className="truncate text-xs leading-tight text-[#6b7a74]">{user?.email || ''}</p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => logout(GATEWAY_LOGOUT_URL)}
            title="Logout"
            className="shrink-0 rounded-xl p-2 text-[#6b7a74] transition-colors hover:bg-[#eef8f0] hover:text-[#0f3d2e]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const dockShortcuts = (() => {
    const all = filteredNav.flatMap(section => section.comingSoon ? [] : [
      ...(section.children?.length ? [] : section.href ? [{label:section.label,href:section.href,icon:section.icon}] : []),
      ...(section.children || []),
    ]);
    const preferred = ['/client/dashboard','/client/chat','/client/pipelines','/client/analytics'];
    const chosen: typeof all = [];
    for(const path of preferred) {
      const match=all.find(item=>item.href===path||item.href.startsWith(path+'?'));
      if(match&&!chosen.some(x=>x.href===match.href))chosen.push(match);
    }
    for(const entry of all) { if(chosen.length>=4)break;if(!chosen.some(x=>x.href===entry.href))chosen.push(entry); }
    return chosen;
  })();
  return <>
    {position!=='bottom'&&<button type="button" onClick={()=>setMobileOpen(v=>!v)} aria-label="Toggle navigation" aria-expanded={mobileOpen} className="dashboard-mobile-nav lg:hidden fixed top-[4.25rem] left-3 z-[1110] rounded-xl border border-white/50 bg-white/55 p-2 text-[#0f3d2e] shadow-sm backdrop-blur-xl">{mobileOpen?<X className="w-5 h-5"/>:<Menu className="w-5 h-5"/>}</button>}
    {position!=='bottom'&&<div className="dashboard-sidebar-spacer hidden shrink-0 transition-[width] duration-300 ease-in-out lg:block" style={{width:desktopOpen?ADMIN_SIDEBAR_WIDTH:ADMIN_SIDEBAR_COLLAPSED_WIDTH}} aria-hidden/>}
    {portalReady?createPortal(<>
      {mobileOpen&&<button aria-label="Close navigation" type="button" className={position==='bottom'?'dashboard-dock-overlay':'lg:hidden fixed inset-0 top-14 z-[1090] bg-black/50'} onClick={closeMobile}/>}
      {position==='bottom'?<>
        <div className="dashboard-bottom-dock" role="navigation" aria-label="Workspace shortcuts">
          {dockShortcuts.map(item=><Link key={item.href} href={item.href} onClick={()=>{showNavBusy(item.href);closeMobile();setSearch(item.href.includes('?')?item.href.slice(item.href.indexOf('?')):'');}} aria-current={hrefMatches(currentHref,item.href)?'page':undefined} title={t(item.label)} className="dashboard-dock-item"><span>{item.icon}</span><small>{t(item.label).replace('WhatsApp QR Inbox','Inbox').replace('WhatsApp Inbox','Inbox')}</small></Link>)}
          <button type="button" className="dashboard-dock-item" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)} aria-label="All workspace tools"><span>{mobileOpen?<X/>:<LayoutGrid/>}</span><small>{mobileOpen?'Close':'More'}</small></button>
        </div>
        {mobileOpen&&<aside className="client-orbitly-aside dashboard-bottom-drawer" aria-label="All workspace tools"><div className="dashboard-drawer-heading"><strong>Workspace tools</strong><button type="button" onClick={closeMobile} aria-label="Close navigation"><X className="h-5 w-5"/></button></div>{sidebar}</aside>}
      </>:<aside className={adminSidebarAsideClass+' dashboard-side-rail w-[248px] '+(mobileOpen?'translate-x-0':'max-lg:-translate-x-full')+(desktopOpen?' lg:w-[248px]':' lg:w-[72px]')} data-position={position} data-mobile-open={mobileOpen}>{sidebar}</aside>}
    </>,document.body):null}
  </>;
}
