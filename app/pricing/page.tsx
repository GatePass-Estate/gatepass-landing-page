'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import LandingLayout, { LP } from '@/components/LandingLayout';
import { Section } from '@/components/HomeComponents';
import images from '@/lib/images';

/* ------------------------------------------------------------------ */
/*  Design tokens (pricing page)                                        */
/* ------------------------------------------------------------------ */
const ORANGE = '#F46036';
/** Figma "p2": #E5F6FF + #000000 @ 20% */
const P2 = 'color-mix(in srgb, #000000 20%, #E5F6FF)';

/* ------------------------------------------------------------------ */
/*  Plans                                                               */
/* ------------------------------------------------------------------ */
type PlanFeature = {
	label: string;
	checked?: boolean;
	/** Rate-card key for Custom selections. */
	key?: string;
	kind?: 'service' | 'ai';
	/** Naira amount from the rate card. */
	price?: number;
	locked?: boolean;
	/** AI features in the same group are mutually exclusive by tier. */
	tierGroup?: 'incident_report_summary' | 'access_anomaly_detection';
	tier?: 1 | 2 | 3;
};

type Plan = {
	id: string;
	name: string;
	subtitle: string;
	price: string;
	showFrom?: boolean;
	detail: string;
	detailMuted?: string;
	/** Fixed monthly organisation fee shown under the uniform ₦630 line. */
	plusFee?: string;
	/** Shown under price in the features overlay (Watch uses a single orange line). */
	overlayDetail?: string;
	footnote?: string;
	cta: string;
	popular?: boolean;
	custom?: boolean;
	monthly?: number;
	features: PlanFeature[];
};

/** Access (free) baseline — always included on every plan. */
const FREE_FEATURES: PlanFeature[] = [
	{ label: "Visitor's Access Code" },
	{ label: "Resident's Access Code" },
	{ label: 'Recent Historical Records, 14 days' },
	{ label: 'Household/Department Management' },
	{ label: 'KYC Identity Verification' },
	{ label: 'Self Registration' },
];

const WATCH_FEATURES: PlanFeature[] = [
	...FREE_FEATURES,
	{ label: 'Extended Historical Records' },
	{ label: 'Guest and Subordinate Management' },
	{ label: 'Incident Reporting and Review' },
	{ label: 'Broadcasts and Announcements' },
	{ label: 'Advanced Code Management' },
];

const SENTINEL_FEATURES: PlanFeature[] = [
	...WATCH_FEATURES,
	{ label: 'Access Code Anomaly Scan' },
	{ label: 'Incident Report Summary and Insights' },
];

const COMMAND_FEATURES: PlanFeature[] = [
	...SENTINEL_FEATURES,
	{ label: 'Anomaly Scan Results In-house AI Review' },
	{ label: 'Incident Report In-house AI Review' },
];

const plans: Plan[] = [
	{
		id: 'access',
		name: 'Access',
		subtitle: 'Get your gate started',
		price: 'FREE',
		detail: 'Up to 10 users',
		cta: 'Calculate Total Cost',
		monthly: 0,
		features: FREE_FEATURES,
	},
	{
		id: 'watch',
		name: 'Watch',
		subtitle: 'Run your gate properly',
		price: '₦630',
		showFrom: true,
		detail: 'per user, per month',
		overlayDetail: 'per user, per month',
		cta: 'Calculate Total Cost',
		monthly: 630,
		features: WATCH_FEATURES,
	},
	{
		id: 'sentinel',
		name: 'Sentinel',
		subtitle: 'Spot trouble early',
		price: '₦630',
		showFrom: true,
		detail: 'per user, per month',
		plusFee: '+ ₦7,500',
		overlayDetail: 'per user, per month + ₦7,500',
		cta: 'Calculate Total Cost',
		popular: true,
		monthly: 7500,
		features: SENTINEL_FEATURES,
	},
	{
		id: 'command',
		name: 'Command',
		subtitle: 'Full security intelligence',
		price: '₦630',
		showFrom: true,
		detail: 'per user, per month',
		plusFee: '+ ₦15,500',
		overlayDetail: 'per user, per month + ₦15,500',
		footnote: 'Fixed fee is charged once per organisation, not per user. Prices exclude VAT (7.5%).',
		cta: 'Calculate Total Cost',
		monthly: 15500,
		features: COMMAND_FEATURES,
	},
	{
		id: 'custom',
		name: 'Custom',
		subtitle: 'Built around your needs',
		price: "Let's Build It",
		detail: 'for multi-site or special needs',
		cta: 'Select your features',
		custom: true,
		footnote:
			'Access features are always included. Service features are per seat. AI features are a flat monthly fee. Prices exclude VAT (7.5%).',
		features: [
			{ key: 'visitor_access_code', label: "Visitor's Access Code", locked: true, checked: true },
			{ key: 'resident_access_code', label: "Resident's Access Code", locked: true, checked: true },
			{
				key: 'basic_historical_records',
				label: 'Recent Historical Records, 14 days',
				locked: true,
				checked: true,
			},
			{
				key: 'household_department_managmt',
				label: 'Household/Department Management',
				locked: true,
				checked: true,
			},
			{ key: 'kyc_id_verification', label: 'KYC Identity Verification', locked: true, checked: true },
			{ key: 'self_registration', label: 'Self Registration', locked: true, checked: true },
			{
				key: 'extended_historical_record',
				label: 'Extended Historical Records',
				kind: 'service',
				price: 70,
				checked: true,
			},
			{
				key: 'guest_management',
				label: 'Guest and Subordinate Management',
				kind: 'service',
				price: 70,
				checked: true,
			},
			{
				key: 'incident_report',
				label: 'Incident Reporting and Review',
				kind: 'service',
				price: 140,
				checked: true,
			},
			{
				key: 'admin_broadcast',
				label: 'Broadcasts and Announcements',
				kind: 'service',
				price: 140,
				checked: true,
			},
			{
				key: 'advanced_code_management',
				label: 'Advanced Code Management',
				kind: 'service',
				price: 140,
				checked: true,
			},
			{
				key: 'access_anomaly_detection_tier_1',
				label: 'Access Code Anomaly Scan',
				kind: 'ai',
				price: 5000,
				tierGroup: 'access_anomaly_detection',
				tier: 1,
				checked: false,
			},
			{
				key: 'access_anomaly_detection_tier_2',
				label: 'Anomaly Scan Results In-house AI Review',
				kind: 'ai',
				price: 4000,
				tierGroup: 'access_anomaly_detection',
				tier: 2,
				checked: false,
			},
			{
				key: 'access_anomaly_detection_tier_3',
				label: 'Anomaly Scan Results Third-Party AI Review',
				kind: 'ai',
				price: 15000,
				tierGroup: 'access_anomaly_detection',
				tier: 3,
				checked: false,
			},
			{
				key: 'incident_report_summary_tier_1',
				label: 'Incident Report Summary and Insights',
				kind: 'ai',
				price: 2500,
				tierGroup: 'incident_report_summary',
				tier: 1,
				checked: false,
			},
			{
				key: 'incident_report_summary_tier_2',
				label: 'Incident Report In-house AI Review',
				kind: 'ai',
				price: 4000,
				tierGroup: 'incident_report_summary',
				tier: 2,
				checked: false,
			},
			{
				key: 'incident_report_summary_tier_3',
				label: 'Incident Report Third-Party AI Review',
				kind: 'ai',
				price: 15000,
				tierGroup: 'incident_report_summary',
				tier: 3,
				checked: false,
			},
		],
	},
];

/* ------------------------------------------------------------------ */
/*  Comparison table                                                    */
/* ------------------------------------------------------------------ */
type Cell = boolean | string;

type CompareRow = { feature: string; values: Cell[] };
type CompareGroup = { category: string; rows: CompareRow[] };

const compareColumns = ['Access', 'Watch', 'Sentinel', 'Command'];

const compareGroups: CompareGroup[] = [
	{
		category: 'Access (Free)',
		rows: [
			{ feature: "Visitor's Access Code", values: [true, true, true, true] },
			{ feature: "Resident's Access Code", values: [true, true, true, true] },
			{ feature: 'Recent Historical Records, 14 days', values: [true, true, true, true] },
			{ feature: 'Household/Department Management', values: [true, true, true, true] },
			{ feature: 'KYC Identity Verification', values: [true, true, true, true] },
			{ feature: 'Self Registration', values: [true, true, true, true] },
		],
	},
	{
		category: 'Watch+',
		rows: [
			{ feature: 'Extended Historical Records', values: [false, true, true, true] },
			{ feature: 'Guest and Subordinate Management', values: [false, true, true, true] },
			{ feature: 'Incident Reporting and Review', values: [false, true, true, true] },
			{ feature: 'Broadcasts and Announcements', values: [false, true, true, true] },
			{ feature: 'Advanced Code Management', values: [false, true, true, true] },
		],
	},
	{
		category: 'AI Security',
		rows: [
			{ feature: 'Access Code Anomaly Scan', values: [false, false, true, true] },
			{ feature: 'Incident Report Summary and Insights', values: [false, false, true, true] },
			{ feature: 'Anomaly Scan Results In-house AI Review', values: [false, false, false, true] },
			{ feature: 'Incident Report In-house AI Review', values: [false, false, false, true] },
		],
	},
];

/* ------------------------------------------------------------------ */
/*  Essentials                                                          */
/* ------------------------------------------------------------------ */
const essentials = [
	{ title: 'Notifications', desc: 'In-app, push and email alerts, including when a guest arrives', icon: images.essentials.notifications },
	{ title: 'User management', desc: 'Register, edit and deactivate users; set roles', icon: images.essentials.userManagement },
	{ title: 'Code sharing', desc: 'Send codes by WhatsApp, any messaging app or copy to clipboard', icon: images.essentials.codeSharing },
	{ title: 'Two-factor sign-in', desc: 'Authenticator app codes with backup recovery codes', icon: images.essentials.twoFactor },
	{ title: 'Face ID and fingerprint', desc: 'Fast biometric login on supported phones', icon: images.essentials.fingerprint },
	{ title: 'Device control', desc: 'See every signed-in device and sign any of them out remotely', icon: images.essentials.deviceControl },
	{ title: 'Stolen-login protection', desc: 'A copied session is detected and shut down automatically', icon: images.essentials.stolenLogin },
	{ title: 'Roles and audit trail', desc: 'Permissions by role; key access and account actions are recorded', icon: images.essentials.rolesAudit },
	{ title: 'iOS and Android apps', desc: 'One app for admins, residents or staff, and guards', icon: images.essentials.apps },
];

/* ------------------------------------------------------------------ */
/*  FAQ                                                                 */
/* ------------------------------------------------------------------ */
const faqs = [
	{
		q: 'Do residents or staff pay anything?',
		a: 'No. Only the community is billed. Residents, staff and guards use the app at no extra cost.',
	},
	{
		q: 'What counts as a user?',
		a: 'Anyone with a GatePass login counts as a user, typically admins, residents, staff or guards registered on your organisation.',
	},
	{
		q: 'Is there a setup fee?',
		a: 'Setup is currently free. You only pay for your plan and any AI tools you choose from the Marketplace. Prices exclude VAT (7.5%).',
	},
	{
		q: 'What do I get on the free plan?',
		a: 'Access is free for up to 10 users with core visitor logging and directory features. Upgrade anytime as you grow.',
	},
	{
		q: 'Why do Sentinel and Command have a fixed fee?',
		a: 'Every paid plan starts at ₦630 per user per month. Sentinel adds ₦7,500 and Command adds ₦15,500 for the included AI capacity on that tier.',
	},
	{
		q: 'Can I add users in the middle of the month?',
		a: 'Yes. A user added mid-cycle pays only for the days left in the month and gets access straight away.',
	},
	{
		q: 'What happens when someone leaves?',
		a: 'If someone leaves, give their seat to someone new in the same cycle at no extra cost.',
	},
	{
		q: 'Can I buy just one AI feature?',
		a: 'Yes. Buy single AI features from the in-app AI Marketplace when you need them, on any plan including the free one. Tier two requires tier one; tier three is always standalone.',
	},
	{
		q: 'Can I choose only the features I need?',
		a: 'Core essentials are included in every plan. Extra AI tools are optional add-ons you can purchase individually.',
	},
	{
		q: 'How do I pay?',
		a: 'Payments are handled securely by Paystack. We accept major Nigerian cards, bank transfer, and approved corporate invoicing for larger plans.',
	},
	{
		q: 'Can we try it first?',
		a: 'Yes. Start on Access for free with up to 10 users, then upgrade when you are ready.',
	},
	{
		q: 'Can I upgrade or downgrade?',
		a: 'Upgrade straight away and pay a prorated amount for the rest of your cycle, or schedule the upgrade for the end of your cycle. Downgrades take effect at the end of your cycle.',
	},
	{
		q: 'Can I pay for several months at once?',
		a: 'Yes. Pay for 1, 3, 6 or 12 months at a time. Longer periods are simply the monthly price times the number of months.',
	},
	{
		q: 'Do prices include VAT?',
		a: 'No. All prices are in Nigerian naira and exclude VAT (7.5%).',
	},
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function CellValue({ value }: { value: Cell }) {
	if (typeof value === 'boolean') {
		return value ? (
			<span className="inline-flex items-center justify-center text-white" aria-label="Included">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
					<path d="m5 13 4 4L19 7" />
				</svg>
			</span>
		) : (
			<span className="inline-block w-3 h-px bg-white/40" aria-label="Not included" />
		);
	}
	return <span className="text-[13px] md:text-sm text-white font-ubuntu-regular whitespace-nowrap">{value}</span>;
}

const PER_USER = 630;
/** Always included on Custom, not shown as a selectable option. */
const CUSTOM_ADMIN_FEE = 70;
const customPlan = plans.find((p) => p.id === 'custom')!;
const customFeatureByKey = Object.fromEntries(
	customPlan.features.filter((f) => f.key).map((f) => [f.key!, f]),
);
const defaultCustomFeatures = Object.fromEntries(
	customPlan.features.filter((f) => f.key).map((f) => [f.key!, !!f.checked || !!f.locked]),
);

const ONBOARDING_CONTACT_HREF =
	'/contact?reason=Integration%20%26%20Onboarding&topic=Guest%20contacts';

const calculablePlans = plans;

/**
 * Custom rate card (Louis):
 * service_total = (admin fee + sum(selected service prices)) × seats
 * ai_total = sum(selected AI prices)
 * subtotal = service_total + ai_total
 * VAT 7.5% is excluded from displayed totals.
 */
function estimateCustomFromFeatures(checkedMap: Record<string, boolean>, users: number) {
	const selectedKeys = Object.entries(checkedMap)
		.filter(([, on]) => on)
		.map(([key]) => key);

	const selectedServices = selectedKeys.reduce((sum, key) => {
		const feat = customFeatureByKey[key];
		if (!feat || feat.kind !== 'service') return sum;
		return sum + (feat.price ?? 0);
	}, 0);

	const servicePerSeat = CUSTOM_ADMIN_FEE + selectedServices;

	const aiTotal = selectedKeys.reduce((sum, key) => {
		const feat = customFeatureByKey[key];
		if (!feat || feat.kind !== 'ai') return sum;
		return sum + (feat.price ?? 0);
	}, 0);

	const seatsCost = servicePerSeat * users;
	return {
		perUser: servicePerSeat,
		adminFee: CUSTOM_ADMIN_FEE,
		selectedServices,
		fixedFee: aiTotal,
		seatsCost,
		total: seatsCost + aiTotal,
	};
}

function estimateForPlan(
	plan: Plan,
	users: number,
	customFeatures: Record<string, boolean> = defaultCustomFeatures,
): {
	plan: Plan;
	perUser: number;
	fixedFee: number;
	seatsCost: number;
	total: number;
	adminFee?: number;
	selectedServices?: number;
} {
	if (plan.id === 'access') return { plan, perUser: 0, fixedFee: 0, seatsCost: 0, total: 0 };
	if (plan.id === 'custom') {
		return { plan, ...estimateCustomFromFeatures(customFeatures, users) };
	}
	if (plan.id === 'watch') {
		const seatsCost = users * PER_USER;
		return { plan, perUser: PER_USER, fixedFee: 0, seatsCost, total: seatsCost };
	}
	if (plan.id === 'sentinel') {
		const fixedFee = 7500;
		const seatsCost = users * PER_USER;
		return { plan, perUser: PER_USER, fixedFee, seatsCost, total: fixedFee + seatsCost };
	}
	if (plan.id === 'command') {
		const fixedFee = 15500;
		const seatsCost = users * PER_USER;
		return { plan, perUser: PER_USER, fixedFee, seatsCost, total: fixedFee + seatsCost };
	}
	const seatsCost = users * PER_USER;
	return { plan, perUser: PER_USER, fixedFee: 0, seatsCost, total: seatsCost };
}

function formatNaira(amount: number) {
	if (amount === 0) return 'FREE';
	return `₦${amount.toLocaleString('en-NG')}`;
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */
export default function PricingPage() {
	const router = useRouter();
	const [users, setUsers] = useState(10);
	const [usersDraft, setUsersDraft] = useState('10');
	const [selectedPlanId, setSelectedPlanId] = useState('access');
	const [customFeatures, setCustomFeatures] = useState<Record<string, boolean>>(defaultCustomFeatures);
	const [planPickerOpen, setPlanPickerOpen] = useState(false);
	const [openFaq, setOpenFaq] = useState<number | null>(0);
	const [featuresPlanId, setFeaturesPlanId] = useState<string | null>(null);
	const planPickerRef = useRef<HTMLDivElement>(null);

	const selectedPlan = useMemo(
		() => calculablePlans.find((p) => p.id === selectedPlanId) ?? calculablePlans[0],
		[selectedPlanId],
	);
	const maxUsers = selectedPlanId === 'access' ? 10 : 500;
	const estimate = useMemo(
		() => estimateForPlan(selectedPlan, users, customFeatures),
		[selectedPlan, users, customFeatures],
	);
	const displayPrice = estimate.perUser === 0 ? 'FREE' : formatNaira(estimate.perUser);
	const userPct = ((users - 1) / (maxUsers - 1)) * 100;
	const featuresPlan = plans.find((p) => p.id === featuresPlanId) ?? null;

	const setUserCount = (value: number) => {
		const next = Math.min(maxUsers, Math.max(1, Math.round(value)));
		setUsers(next);
		setUsersDraft(String(next));
	};

	const selectPlan = (planId: string) => {
		setSelectedPlanId(planId);
		if (planId === 'access' && users > 10) {
			setUsers(10);
			setUsersDraft('10');
		}
	};

	useEffect(() => {
		document.title = 'Pricing | GatePass';
	}, []);

	useEffect(() => {
		const hash = window.location.hash.replace('#', '');
		if (!hash) return;
		const el = document.getElementById(hash);
		if (el) {
			requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
		}
	}, []);

	useEffect(() => {
		if (!featuresPlanId) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setFeaturesPlanId(null);
		};
		document.addEventListener('keydown', onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = prev;
		};
	}, [featuresPlanId]);

	useEffect(() => {
		if (!planPickerOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setPlanPickerOpen(false);
		};
		const onPointer = (e: PointerEvent) => {
			if (planPickerRef.current?.contains(e.target as Node)) return;
			setPlanPickerOpen(false);
		};
		document.addEventListener('keydown', onKey);
		// bubble phase so option clicks register before any outside-close logic
		document.addEventListener('pointerdown', onPointer);
		return () => {
			document.removeEventListener('keydown', onKey);
			document.removeEventListener('pointerdown', onPointer);
		};
	}, [planPickerOpen]);

	const scrollToCalculator = () => {
		document.getElementById('calculate')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const handleCta = () => {
		router.push(ONBOARDING_CONTACT_HREF);
	};

	const handlePlanCta = (plan: Plan) => {
		if (plan.custom) {
			setFeaturesPlanId(plan.id);
			return;
		}
		selectPlan(plan.id);
		setPlanPickerOpen(false);
		scrollToCalculator();
	};

	return (
		<LandingLayout>
			{/* ========================================================= */}
			{/*  HERO + PLANS                                              */}
			{/* ========================================================= */}
			<Section className="pt-14 md:pt-20 pb-16 md:pb-24">
				<div className="text-center mx-auto mb-12 md:mb-16">
					<h1 className="mb-5 text-[28px] sm:text-[36px] md:text-[56px] font-ubuntu-bold leading-[1.15] text-center md:whitespace-nowrap" style={{ color: P2 }}>
						Simple plans that grow with your gate
					</h1>
					<p className="mx-auto text-base md:text-lg font-ubuntu-regular leading-relaxed md:whitespace-nowrap" style={{ color: P2 }}>
						Pay per user, add AI tools when you need them. Residents and staff use the app at no extra cost.
					</p>
				</div>

				<div className="mx-auto w-full max-w-[1580px]">
					{/* Top row — 3 plans */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 pt-4">
						{plans.slice(0, 3).map((plan) => (
							<PlanCard
								key={plan.id}
								plan={plan}
								onCta={() => handlePlanCta(plan)}
								onViewFeatures={() => setFeaturesPlanId(plan.id)}
							/>
						))}
					</div>

					{/* Bottom row — 2 plans, centered */}
					<div className="grid grid-cols-1 md:grid-cols-6 gap-5">
						{plans.slice(3).map((plan, i) => (
							<div key={plan.id} className={i === 0 ? 'md:col-span-2 md:col-start-2' : 'md:col-span-2 md:col-start-4'}>
								<PlanCard
									plan={plan}
									onCta={() => handlePlanCta(plan)}
									onViewFeatures={() => setFeaturesPlanId(plan.id)}
								/>
							</div>
						))}
					</div>
				</div>
			</Section>

			{featuresPlan && (
				<FeaturesOverlay
					key={featuresPlan.id}
					plan={featuresPlan}
					initialCheckedMap={featuresPlan.custom ? customFeatures : undefined}
					onClose={() => setFeaturesPlanId(null)}
					onCta={(checkedMap) => {
						setFeaturesPlanId(null);
						if (featuresPlan.custom) {
							setCustomFeatures({
								...(checkedMap ?? defaultCustomFeatures),
								visitor_access_code: true,
								resident_access_code: true,
								basic_historical_records: true,
								household_department_managmt: true,
								kyc_id_verification: true,
								self_registration: true,
							});
							selectPlan('custom');
						} else {
							selectPlan(featuresPlan.id);
						}
						setPlanPickerOpen(false);
						scrollToCalculator();
					}}
				/>
			)}

			{/* ========================================================= */}
			{/*  PRICE NOTES TICKER                                        */}
			{/* ========================================================= */}
			<PriceTicker />

			{/* ========================================================= */}
			{/*  CALCULATOR                                                */}
			{/* ========================================================= */}
			<div id="calculate" className="w-full pb-16 md:pb-28 px-4 sm:px-5 md:px-10 scroll-mt-24">
				<div
					className="mx-auto w-full max-w-[1520px] rounded-[12px] p-5 sm:p-7 md:p-10 lg:p-[48px] md:min-h-[900px] flex flex-col justify-center"
					style={{ background: 'rgba(26, 45, 66, 0.44)' }}
				>
					<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(280px,42%)] gap-5 sm:gap-7 lg:gap-10 items-stretch w-full">
						{/* Left */}
						<div className="flex flex-col min-w-0">
							<div className="mb-6 md:mb-9">
								<h2 className="text-[24px] sm:text-[26px] md:text-[34px] font-ubuntu-regular text-white mb-3 leading-[1.25]">
									<a href="#calculate" className="text-inherit no-underline hover:underline decoration-white/40 underline-offset-4">
										Calculate Your GatePass Cost.
									</a>
								</h2>
								<p className="text-[14px] md:text-[15px] font-ubuntu-regular leading-[1.6] max-w-[480px]" style={{ color: '#8FA3B5' }}>
									Tell us what you&apos;re setting up and how many users you have. We&apos;ll show you the monthly cost of each plan.
								</p>
							</div>

							<div className="flex flex-col gap-4 flex-1">
								{/* 01 */}
								<div className="rounded-[14px] border px-4 sm:px-5 py-5" style={{ borderColor: 'rgba(206,229,237,0.18)', background: 'transparent' }}>
									<p className="text-[14px] md:text-[15px] font-ubuntu-medium text-white mb-4">01 What are you setting up?</p>
									<div
										className="inline-flex flex-col items-center justify-center gap-2 w-[104px] h-[94px] rounded-[10px] border"
										style={{ background: 'rgba(14,43,79,0.5)', borderColor: 'rgba(206,229,237,0.38)' }}
									>
										<img src={images.housingEstate} alt="" className="w-10 h-10 object-contain" aria-hidden />
										<span className="text-[12px] font-ubuntu-medium text-white">Community</span>
									</div>
								</div>

								{/* 02 */}
								<div className="rounded-[14px] border px-4 sm:px-5 py-5 sm:py-6 md:py-7 flex-1 flex flex-col" style={{ borderColor: 'rgba(206,229,237,0.18)', background: 'transparent' }}>
									<p className="text-[14px] md:text-[15px] font-ubuntu-medium text-white mb-6 sm:mb-8">02 How many users?</p>
									<div className="flex items-center gap-3 sm:gap-4 md:gap-5 mt-auto">
										<div className="flex-1 min-w-0">
											<input
												type="range"
												min={1}
												max={maxUsers}
												value={users}
												onChange={(e) => setUserCount(Number(e.target.value))}
												className="pricing-user-slider w-full cursor-pointer"
												style={{
													background: `linear-gradient(to right, #407E70 0%, #407E70 ${userPct}%, #1E293B ${userPct}%, #1E293B 100%)`,
												}}
												aria-label="Number of users"
											/>
											<div className="flex justify-between mt-3">
												<span className="text-[10px] font-ubuntu-medium tracking-[0.08em] uppercase text-[#8FA3B5]">1 User</span>
												<span className="text-[10px] font-ubuntu-medium tracking-[0.08em] uppercase text-[#8FA3B5]">{maxUsers} Users</span>
											</div>
										</div>
										<div
											className="shrink-0 w-[64px] h-[64px] sm:w-[76px] sm:h-[76px] rounded-[10px] border flex items-center justify-center"
											style={{ background: 'rgba(14,43,79,0.5)', borderColor: 'rgba(206,229,237,0.32)' }}
										>
											<input
												type="number"
												min={1}
												max={maxUsers}
												value={usersDraft}
												onChange={(e) => {
													const raw = e.target.value;
													setUsersDraft(raw);
													if (raw === '') return;
													const n = Number(raw);
													if (!Number.isNaN(n)) setUsers(Math.min(maxUsers, Math.max(1, Math.round(n))));
												}}
												onBlur={() => {
													const n = Number(usersDraft);
													setUserCount(Number.isNaN(n) ? users : n);
												}}
												onKeyDown={(e) => {
													if (e.key === 'Enter') {
														(e.target as HTMLInputElement).blur();
													}
												}}
												className="w-full h-full bg-transparent border-none outline-none text-center text-[22px] sm:text-[28px] font-ubuntu-medium text-white tabular-nums leading-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
												aria-label="Type number of users"
											/>
										</div>
									</div>
								</div>
							</div>
						</div>

						{/* Right summary */}
						<div className="w-full flex flex-col h-full px-5 py-7 sm:px-7 sm:py-8 md:px-9 md:py-9" style={{ background: '#0E2B4F', borderRadius: 20 }}>
							<div ref={planPickerRef} className="relative flex items-center gap-2 mb-7 sm:mb-9">
								<p className="text-[12px] font-ubuntu-medium tracking-[0.12em] uppercase" style={{ color: '#5DBE9D' }}>
									Plan: {estimate.plan.name}
								</p>
								<button
									type="button"
									onClick={() => setPlanPickerOpen((o) => !o)}
									className="inline-flex items-center justify-center bg-transparent border-none p-0 cursor-pointer"
									aria-label="Change plan"
									aria-expanded={planPickerOpen}
								>
									<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5DBE9D" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
										<path d="M12 20h9" />
										<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
									</svg>
								</button>
								{planPickerOpen && (
									<div
										className="absolute left-0 top-full mt-2 z-20 min-w-[160px] rounded-[10px] border py-1.5 shadow-xl"
										style={{ background: '#0A1F38', borderColor: 'rgba(206,229,237,0.2)' }}
									>
										{calculablePlans.map((plan) => (
											<button
												key={plan.id}
												type="button"
												onClick={() => {
													selectPlan(plan.id);
													setPlanPickerOpen(false);
												}}
												className={`w-full text-left px-3.5 py-2 text-[13px] font-ubuntu-regular border-none cursor-pointer bg-transparent hover:bg-white/5 ${
													plan.id === selectedPlanId ? 'text-[#5DBE9D]' : 'text-white/85'
												}`}
											>
												{plan.name}
											</button>
										))}
									</div>
								)}
							</div>

							<div className="mb-6 sm:mb-7">
								<p className="text-[28px] sm:text-[34px] font-ubuntu-bold text-white leading-none mb-2">
									{users} <span className="text-[20px] sm:text-[24px] font-ubuntu-bold">Users</span>
								</p>
								<p className="text-[13px] font-ubuntu-regular text-[#8FA3B5]">Selected Number of Users</p>
							</div>

							<div className="mb-5 sm:mb-6">
								<p className="text-[36px] sm:text-[46px] font-ubuntu-bold text-white leading-none mb-2">{displayPrice}</p>
								<p className="text-[13px] font-ubuntu-regular text-[#8FA3B5]">Cost per user per month</p>
							</div>

							<div className="h-px w-full mb-5 bg-white/25" />

							{/* Calculation breakdown */}
							<div className="mb-6 sm:mb-7 flex flex-col gap-2.5">
								<p className="text-[12px] font-ubuntu-medium tracking-[0.08em] uppercase text-[#5DBE9D] mb-1">Breakdown</p>
								{estimate.plan.id === 'access' ? (
									<p className="text-[13px] font-ubuntu-regular text-[#8FA3B5] leading-relaxed">
										Access is free for up to 10 users. No per-user charge on this plan.
									</p>
								) : estimate.plan.id === 'custom' ? (
									<>
										<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
											<span className="text-[#8FA3B5]">Administrative fee (per user)</span>
											<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.adminFee ?? CUSTOM_ADMIN_FEE)}</span>
										</div>
										{(estimate.selectedServices ?? 0) > 0 && (
											<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
												<span className="text-[#8FA3B5]">Selected services (per user)</span>
												<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.selectedServices ?? 0)}</span>
											</div>
										)}
										<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
											<span className="text-[#8FA3B5]">
												{users} user{users === 1 ? '' : 's'} × {formatNaira(estimate.perUser)}
											</span>
											<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.seatsCost)}</span>
										</div>
										{estimate.fixedFee > 0 && (
											<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
												<span className="text-[#8FA3B5]">AI tools (monthly)</span>
												<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.fixedFee)}</span>
											</div>
										)}
										<div className="h-px w-full my-1 bg-white/15" />
										<div className="flex items-start justify-between gap-3">
											<span className="text-[14px] font-ubuntu-medium text-white">Monthly total</span>
											<span className="text-[18px] sm:text-[20px] font-ubuntu-bold text-white tabular-nums leading-none shrink-0">
												{formatNaira(estimate.total)}
											</span>
										</div>
										<p className="text-[11px] font-ubuntu-regular text-[#8FA3B5]/80">Before VAT (7.5%)</p>
									</>
								) : (
									<>
										{estimate.fixedFee > 0 && (
											<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
												<span className="text-[#8FA3B5]">{estimate.plan.name} fixed fee</span>
												<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.fixedFee)}</span>
											</div>
										)}
										<div className="flex items-start justify-between gap-3 text-[13px] font-ubuntu-regular">
											<span className="text-[#8FA3B5]">
												{users} user{users === 1 ? '' : 's'} × {formatNaira(estimate.perUser)}
											</span>
											<span className="text-white tabular-nums shrink-0">{formatNaira(estimate.seatsCost)}</span>
										</div>
										<div className="h-px w-full my-1 bg-white/15" />
										<div className="flex items-start justify-between gap-3">
											<span className="text-[14px] font-ubuntu-medium text-white">Monthly total</span>
											<span className="text-[18px] sm:text-[20px] font-ubuntu-bold text-white tabular-nums leading-none shrink-0">
												{formatNaira(estimate.total)}
											</span>
										</div>
										<p className="text-[11px] font-ubuntu-regular text-[#8FA3B5]/80">Before VAT (7.5%)</p>
									</>
								)}
							</div>

							<p className="text-[13px] font-ubuntu-regular leading-relaxed text-[#8FA3B5] mb-8">
								Residents and staff use the app at no extra cost.
								<br />
								Setup is currently free. Prices exclude VAT (7.5%).
							</p>

							<button
								type="button"
								onClick={handleCta}
								className="mt-auto w-full rounded-[12px] px-5 py-3.5 font-ubuntu-medium text-[14px] text-white transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center gap-2 border-none"
								style={{ background: '#E8744F' }}
							>
								Get Started
								<span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-white/55">
									<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
										<path d="M7 17 17 7M7 7h10v10" />
									</svg>
								</span>
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* ========================================================= */}
			{/*  COMPARISON                                                */}
			{/* ========================================================= */}
			<Section id="compare" className="pb-24 md:pb-32 scroll-mt-24">
				<div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
					<h2 className="mb-4 text-[32px] md:text-[44px] font-ubuntu-bold leading-tight text-white">Compare every feature</h2>
					<p className="text-[15px] md:text-base font-ubuntu-regular text-[#A0AEC0]">A closer look at what&apos;s included in each plan, so you can make the right decision.</p>
				</div>

				<p className="md:hidden text-[12px] font-ubuntu-regular text-white/45 mb-3 text-center">Swipe sideways to compare plans</p>
				<div className="overflow-x-auto overscroll-x-contain -mx-4 sm:-mx-6 md:mx-0 pb-2 [scrollbar-width:thin]">
					<div className="min-w-[720px] md:min-w-[900px]">
						{compareGroups.map((group) => (
							<div key={group.category} className="mb-0">
								{/* Section header bar — padding lives on cells so sticky col stays flush */}
								<div
									className="grid items-center"
									style={{
										gridTemplateColumns: 'minmax(168px, 1.55fr) repeat(4, minmax(96px, 1fr))',
										background: '#152A4E',
									}}
								>
									<p
										className="text-[13px] md:text-[15px] font-ubuntu-semibold text-white sticky left-0 z-[2] py-[18px] pl-4 pr-3 sm:pl-5 md:pl-6"
										style={{ background: '#152A4E', boxShadow: '6px 0 10px rgba(4,22,45,0.35)' }}
									>
										{group.category}
									</p>
									{compareColumns.map((col) => (
										<p key={col} className="text-[13px] md:text-[15px] font-ubuntu-semibold text-white text-center py-[18px] px-2">
											{col}
										</p>
									))}
								</div>

								{/* Feature rows */}
								{group.rows.map((row, i) => {
									const rowBg = i % 2 === 0 ? '#04162D' : '#0F2138';
									return (
										<div
											key={row.feature}
											className="grid items-center border-b border-white/5"
											style={{
												gridTemplateColumns: 'minmax(168px, 1.55fr) repeat(4, minmax(96px, 1fr))',
												background: rowBg,
											}}
										>
											<p
												className="text-[12px] sm:text-[13px] md:text-[14px] font-ubuntu-regular text-white/90 leading-relaxed sticky left-0 z-[2] py-4 sm:py-5 pl-4 pr-3 sm:pl-5 md:pl-6"
												style={{ background: rowBg, boxShadow: '6px 0 10px rgba(4,22,45,0.35)' }}
											>
												{row.feature}
											</p>
											{row.values.map((v, vi) => (
												<div key={vi} className="flex items-center justify-center min-h-[24px] py-4 sm:py-5 px-2">
													<CellValue value={v} />
												</div>
											))}
										</div>
									);
								})}
							</div>
						))}
					</div>
				</div>

				<p className="text-center text-[14px] font-ubuntu-regular text-[#A0AEC0] mt-10">
					Missing an AI feature? You can purchase individual tools from the{' '}
					<a href="#addons" className="underline underline-offset-2 text-white hover:opacity-80">
						AI Marketplace
					</a>{' '}
					on any plan.
				</p>
			</Section>

			{/* ========================================================= */}
			{/*  ESSENTIALS                                                */}
			{/* ========================================================= */}
			<Section className="pb-20 md:pb-28">
				<div className="mb-8 md:mb-10 max-w-3xl">
					<p className="text-[14px] font-ubuntu-medium mb-3" style={{ color: '#5DBE9D' }}>
						Included in every plan
					</p>
					<h2 className="text-[28px] md:text-[40px] font-ubuntu-bold leading-[1.2] text-white">Every plan comes with the essentials.</h2>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[19px] md:gap-[22px]">
					{essentials.map((item) => (
						<div
							key={item.title}
							className="rounded-[14px] px-4 py-4 sm:px-5 sm:py-5 md:px-6 md:py-[26px] flex items-start sm:items-center gap-3 sm:gap-[14px] md:gap-4 min-h-0 sm:min-h-[120px] md:min-h-[148px]"
							style={{ background: '#112033' }}
						>
							<div
								className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-[14px] flex items-center justify-center"
								style={{ background: '#19283E' }}
							>
								<img src={item.icon} alt="" className="w-[22px] h-[22px] sm:w-[26px] sm:h-[26px] object-contain" aria-hidden />
							</div>
							<div className="min-w-0 flex-1">
								<h4 className="text-white font-ubuntu-semibold text-[15px] md:text-[16px] leading-snug mb-1">{item.title}</h4>
								<p className="text-white font-ubuntu-regular text-[13px] md:text-[14px] leading-[1.45] break-words">{item.desc}</p>
							</div>
						</div>
					))}
				</div>
			</Section>

			{/* ========================================================= */}
			{/*  ADD-ONS                                                   */}
			{/* ========================================================= */}
			<MarketplaceSection />

			{/* ========================================================= */}
			{/*  HOW BILLING WORKS                                         */}
			{/* ========================================================= */}
			<Section className="pb-20 md:pb-28">
				<div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
					<h2 className="text-[32px] md:text-[44px] font-ubuntu-bold leading-tight text-white text-center mb-4">
						How billing works.
					</h2>
					<p className="text-[15px] md:text-base font-ubuntu-regular text-white/70 leading-relaxed">
						No complicated billing surprises. Just a straightforward way to manage your organisation&apos;s subscription.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] gap-5 md:gap-6 items-start lg:items-stretch">
					{/* Formula card */}
					<div
						className="rounded-[20px] sm:rounded-[24px] px-5 py-7 sm:px-8 sm:py-8 md:px-10 md:py-10 flex flex-col justify-between overflow-hidden h-full min-h-[320px] lg:min-h-0"
						style={{ background: '#3D7A6E' }}
					>
						<div className="flex flex-col items-start gap-3">
							<p className="text-white font-ubuntu-medium text-[15px] sm:text-[16px] md:text-[18px] leading-snug max-w-[300px]">
								Number of users × Per-user rate +
								<br />
								The plan&apos;s fixed fee
							</p>
							<p className="text-white font-ubuntu-bold text-[22px] sm:text-[24px] md:text-[28px] leading-none">= Monthly bill</p>
							<a
								href="#calculate"
								className="inline-flex items-center gap-1.5 text-white font-ubuntu-medium text-[14px] md:text-[15px] underline underline-offset-4 decoration-white/55 hover:decoration-white transition-colors mt-1"
							>
								See how the numbers work
								<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
									<path d="M7 17 17 7M7 7h10v10" />
								</svg>
							</a>
						</div>
						<div className="flex justify-center items-center flex-1 w-full py-4 sm:py-6 min-h-[220px]">
							<img
								src={images.calculatorIllust}
								alt=""
								className="w-full max-w-[360px] sm:max-w-[420px] md:max-w-[480px] object-contain scale-110 origin-center"
								aria-hidden
							/>
						</div>
					</div>

					{/* Right column — billing points */}
					<div className="flex flex-col gap-3 md:gap-[14px] h-full">
						{[
							{
								title: '01 Add users any time',
								body: 'A user added mid-cycle pays only for the days left in the month and gets access straight away.',
								icon: images.billing.addUsers,
							},
							{
								title: '02 Reuse seats',
								body: 'If someone leaves, give their seat to someone new in the same cycle at no extra cost.',
								icon: images.billing.reuseSeats,
							},
							{
								title: '03 Add AI tools one at a time',
								body: 'Buy single AI features from the in-app AI Marketplace when you need them.',
								icon: images.billing.aiTools,
							},
							{
								title: '04 Residents and staff at no extra cost',
								body: 'Only the community is billed. Residents and staff use the app at no extra cost. Setup is currently free. Prices exclude VAT (7.5%).',
								icon: images.billing.gift,
							},
							{
								title: '05 Pay monthly or ahead',
								body: 'Pay for 1, 3, 6 or 12 months at a time. Longer periods are simply the monthly price times the number of months.',
								icon: images.billing.payAhead,
							},
							{
								title: '06 Change plans any time',
								body: 'Upgrade straight away and pay a prorated amount for the rest of your cycle, or schedule the upgrade for the end of your cycle. Downgrades take effect at the end of your cycle, and you pay the lower price from then.',
								icon: images.billing.changePlans,
							},
						].map((item) => (
							<div
								key={item.title}
								className="rounded-[14px] px-4 py-4 md:px-5 md:py-[18px] flex items-center gap-3.5 md:gap-4"
								style={{ background: '#112033' }}
							>
								<div
									className="shrink-0 w-11 h-11 rounded-[10px] flex items-center justify-center"
									style={{ background: '#19283E' }}
								>
									<img src={item.icon} alt="" className="w-[22px] h-[22px] object-contain" aria-hidden />
								</div>
								<div className="min-w-0">
									<h4 className="text-white font-ubuntu-semibold text-[15px] md:text-[16px] leading-snug mb-1">{item.title}</h4>
									<p className="text-white/70 font-ubuntu-regular text-[13px] md:text-[14px] leading-[1.45]">{item.body}</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</Section>

			{/* ========================================================= */}
			{/*  FAQ                                                       */}
			{/* ========================================================= */}
			<Section id="faq" className="pb-20 md:pb-28 scroll-mt-24">
				<div
					className="max-w-[1060px] mx-auto rounded-[16px] sm:rounded-[20px] px-4 pt-8 pb-5 sm:px-6 sm:pt-10 sm:pb-6 md:px-14 md:pt-14 md:pb-8"
					style={{ background: '#152233' }}
				>
					<div className="text-center mb-8 sm:mb-10 md:mb-12">
						<p className="text-[14px] md:text-[15px] font-ubuntu-medium mb-3" style={{ color: '#5DBE9D' }}>
							Everything else you need to know.
						</p>
						<h2 className="text-[24px] sm:text-[28px] md:text-[40px] font-ubuntu-bold leading-tight text-white">
							<a href="#faq" className="text-inherit no-underline hover:underline decoration-white/40 underline-offset-4">
								Frequently Asked Questions.
							</a>
						</h2>
					</div>

					<div>
						{faqs.map((item, i) => {
							const isOpen = openFaq === i;
							const isLast = i === faqs.length - 1;
							return (
								<div key={item.q}>
									<button
										type="button"
										onClick={() => setOpenFaq(isOpen ? null : i)}
										className="w-full flex items-start sm:items-center justify-between gap-4 sm:gap-6 py-4 sm:py-[18px] md:py-5 text-left cursor-pointer bg-transparent border-none px-0"
										aria-expanded={isOpen}
									>
										<span className="text-[14px] sm:text-[15px] md:text-[16px] font-ubuntu-medium text-white leading-snug min-w-0">
											{item.q}
										</span>
										<span className="shrink-0 text-white/90 text-[22px] leading-none font-ubuntu-regular select-none mt-0.5" aria-hidden>
											+
										</span>
									</button>
									{/* Divider under every question (also separates Q from answer when open) */}
									{(!isLast || isOpen) && (
										<div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.1)' }} />
									)}
									<div
										className={`overflow-hidden transition-all duration-300 ${
											isOpen ? 'max-h-[320px] opacity-100' : 'max-h-0 opacity-0'
										}`}
									>
										<div className="rounded-[8px] px-3.5 py-3.5 sm:px-4 sm:py-4 md:px-5 md:py-5 my-3 sm:my-4" style={{ background: '#19283E' }}>
											<p className="text-white font-ubuntu-regular text-[13px] sm:text-[14px] md:text-[15px] leading-relaxed">
												{item.a}
											</p>
										</div>
										{!isLast && <div className="h-px w-full" style={{ background: 'rgba(255,255,255,0.1)' }} />}
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</Section>

			{/* ========================================================= */}
			{/*  CTA BANNER                                                */}
			{/* ========================================================= */}
			<Section className="pb-16 md:pb-24">
				<div
					className="rounded-[20px] sm:rounded-[28px] px-5 py-10 sm:px-8 sm:py-14 md:px-16 md:py-[72px] flex flex-col items-center text-center"
					style={{ background: '#39786E' }}
				>
					<p className="text-white font-ubuntu-regular text-[12px] sm:text-[13px] md:text-[14px] mb-4 sm:mb-5 tracking-wide max-w-[280px] sm:max-w-none leading-relaxed">
						Take Control <span className="mx-1.5 opacity-80">•</span> Stay Secured <span className="mx-1.5 opacity-80">•</span> Move Smarter
					</p>
					<h2 className="text-[24px] sm:text-[28px] md:text-[44px] font-ubuntu-regular text-white leading-tight mb-4 max-w-3xl">
						Let&apos;s Make Your Gate Smarter
					</h2>
					<p className="text-white/90 font-ubuntu-regular text-[14px] md:text-[16px] leading-relaxed mb-8 md:mb-10 max-w-xl">
						See how GatePass can work for your community. Book a free demo and let&apos;s get your organisation started.
					</p>
					<button
						type="button"
						onClick={() => router.push('/contact?reason=Request%20a%20Demo')}
						className="w-full sm:w-auto rounded-[12px] px-14 sm:px-16 md:px-20 min-w-[220px] sm:min-w-[260px] h-[52px] md:h-[56px] bg-[#F4F7F9] text-[#04162D] font-ubuntu-medium text-[14px] md:text-[15px] hover:bg-white transition-colors cursor-pointer border-none inline-flex items-center justify-center gap-2.5"
					>
						Book A Demo
						<span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#04162D]/35">
							<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
								<path d="M7 17 17 7M7 7h10v10" />
							</svg>
						</span>
					</button>
				</div>
			</Section>
		</LandingLayout>
	);
}

/* ------------------------------------------------------------------ */
/*  AI Marketplace                                                      */
/* ------------------------------------------------------------------ */
const MARKETPLACE_TOOL_BLURB =
	'See unusual patterns, understand user behavior, and uncover hidden insights all from your dashboard.';

const MARKETPLACE_TOOLS = [
	{
		id: 'incident-summary',
		label: 'Incident Report Summary',
		title: 'Incident Summary Report',
		description: MARKETPLACE_TOOL_BLURB,
		image: images.incidentSummaryIllust,
	},
	{
		id: 'anomaly-detection',
		label: 'Anomaly Detection',
		title: 'Anomaly Detection',
		description: MARKETPLACE_TOOL_BLURB,
		image: images.anomalyDetectionIllust,
	},
	{
		id: 'access-volume',
		label: 'Access Volume Prediction',
		title: 'Access Volume Prediction',
		description: MARKETPLACE_TOOL_BLURB,
		image: images.accessVolumePredictionIllust,
	},
	{
		id: 'temporary-anomaly',
		label: 'Temporal Anomaly Detection',
		title: 'Temporal Anomaly Detection',
		description: MARKETPLACE_TOOL_BLURB,
		image: images.temporaryAnomalyDetectionIllust,
	},
	{
		id: 'exploratory-data',
		label: 'Exploratory Data Analysis',
		title: 'Exploratory Data Analysis',
		description: MARKETPLACE_TOOL_BLURB,
		image: images.exploratoryDataAnalysisIllust,
	},
] as const;

function marketplaceOffset(index: number, active: number, count: number) {
	let delta = index - active;
	if (delta > count / 2) delta -= count;
	if (delta < -count / 2) delta += count;
	return delta;
}

function MarketplaceSection() {
	const router = useRouter();
	const [activeIndex, setActiveIndex] = useState(0);
	const active = MARKETPLACE_TOOLS[activeIndex] ?? MARKETPLACE_TOOLS[0];
	const count = MARKETPLACE_TOOLS.length;

	const goTo = (index: number) => {
		setActiveIndex(((index % count) + count) % count);
	};

	return (
		<Section id="addons" className="pb-20 md:pb-28 scroll-mt-24">
			<div className="mb-8 md:mb-10 max-w-3xl">
				<p className="text-[14px] md:text-[15px] font-ubuntu-regular mb-3" style={{ color: '#3E7673' }}>
					Your security setup shouldn&apos;t be limited.
				</p>
				<h2 className="text-[28px] md:text-[40px] font-ubuntu-bold leading-[1.2] text-white">
					Pay only for what you need.
				</h2>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6 items-stretch">
				{/* Write-up + stacked card preview (pill-driven) */}
				<div
					className="relative rounded-[20px] overflow-hidden flex flex-col min-h-[540px] sm:min-h-[580px] md:min-h-[620px]"
					style={{ background: '#F6FAFC' }}
				>
					<div className="relative z-[3] px-6 pt-7 sm:px-8 sm:pt-8 md:px-10 md:pt-9 pb-3 shrink-0">
						<p className="text-[13px] font-ubuntu-medium mb-2.5" style={{ color: ORANGE }}>
							AI Tool
						</p>
						<h3
							key={`${active.id}-title`}
							className="marketplace-copy-in text-[24px] sm:text-[28px] md:text-[32px] font-ubuntu-bold text-[#0A1628] leading-[1.15] mb-2.5"
						>
							{active.title}
						</h3>
						<p
							key={`${active.id}-desc`}
							className="marketplace-copy-in text-[#6B7C8F] font-ubuntu-regular text-[14px] md:text-[15px] leading-relaxed max-w-md"
						>
							{active.description}
						</p>
					</div>

					<div className="relative flex-1 min-h-[280px] sm:min-h-[320px] md:min-h-[360px] flex items-center justify-center px-2 overflow-hidden">
						{MARKETPLACE_TOOLS.map((tool, index) => {
							const offset = marketplaceOffset(index, activeIndex, count);
							const isActive = offset === 0;
							const abs = Math.abs(offset);

							const slide = offset === 0 ? 0 : offset * 36 + (offset > 0 ? 4 : -4) * Math.max(0, abs - 1);
							const scale = isActive ? 1 : abs === 1 ? 0.9 : 0.82;
							const y = isActive ? 0 : abs === 1 ? 10 : 18;
							const opacity = isActive ? 1 : abs === 1 ? 0.45 : 0.12;
							const zIndex = isActive ? 5 : Math.max(1, 4 - abs);
							const blur = isActive ? 0 : abs === 1 ? 0.4 : 1.2;

							return (
								<button
									key={tool.id}
									type="button"
									onClick={() => {
										if (!isActive) goTo(index);
									}}
									aria-label={isActive ? tool.title : `Show ${tool.title}`}
									aria-current={isActive ? 'true' : undefined}
									tabIndex={isActive || abs > 1 ? -1 : 0}
									className="marketplace-card absolute left-1/2 top-1/2 w-[58%] max-w-[240px] sm:max-w-[260px] md:max-w-[280px] border-none bg-transparent p-0"
									style={{
										aspectRatio: '600 / 540',
										height: 'auto',
										maxHeight: '90%',
										transform: `translate3d(calc(-50% + ${slide}%), calc(-50% + ${y}px), 0) scale(${scale})`,
										opacity,
										zIndex,
										filter: blur ? `blur(${blur}px)` : 'blur(0px)',
										pointerEvents: abs === 1 ? 'auto' : 'none',
										cursor: abs === 1 ? 'pointer' : 'default',
									}}
								>
									<span
										className="marketplace-card-face relative flex items-center justify-center w-full h-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-white p-3 sm:p-4"
										style={{
											boxShadow: isActive
												? '0 20px 40px rgba(10, 22, 40, 0.14), 0 4px 10px rgba(10, 22, 40, 0.05)'
												: '0 8px 20px rgba(10, 22, 40, 0.08)',
										}}
									>
										<img
											src={tool.image}
											alt=""
											className="pointer-events-none select-none block w-full h-full object-contain object-center rounded-[14px] sm:rounded-[16px]"
											draggable={false}
										/>
									</span>
								</button>
							);
						})}
					</div>
				</div>

				{/* AI Marketplace CTA — pills drive the stacked preview */}
				<div
					className="rounded-[20px] overflow-hidden px-6 py-8 sm:px-8 sm:py-9 md:px-11 md:py-11 flex flex-col min-h-[540px] sm:min-h-[580px] md:min-h-[620px]"
					style={{ background: '#E46A45' }}
				>
					<p className="text-[15px] md:text-[16px] font-ubuntu-medium text-white/90 mb-3">Smarter security, on demand.</p>
					<h3 className="text-[28px] sm:text-[32px] md:text-[40px] font-ubuntu-bold text-white leading-[1.15] mb-4">AI Marketplace</h3>
					<p className="text-white/95 font-ubuntu-regular text-[15px] md:text-[16px] leading-[1.55] mb-7 sm:mb-8 max-w-[440px]">
						Need one AI tool without upgrading your whole plan? Buy it on its own from the in-app AI Marketplace. Available on every plan, including the free one.
					</p>

					<div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-8 sm:mb-10" role="tablist" aria-label="AI marketplace tools">
						{MARKETPLACE_TOOLS.map((tool, index) => {
							const isActive = index === activeIndex;
							return (
								<button
									key={tool.id}
									type="button"
									role="tab"
									aria-selected={isActive}
									onClick={() => goTo(index)}
									className={`inline-flex items-center rounded-full border px-3.5 py-2 sm:px-4 sm:py-2.5 text-[12px] sm:text-[13px] font-ubuntu-medium cursor-pointer transition-colors ${
										isActive ? 'bg-white text-[#E46A45] border-white' : 'bg-transparent text-white border-white/70 hover:bg-white/10 hover:border-white'
									}`}
								>
									{tool.label}
								</button>
							);
						})}
					</div>

					<p className="text-white/85 font-ubuntu-regular text-[13px] md:text-[14px] mb-5 mt-auto">
						Each tool is priced separately. See prices in the app.
					</p>

					<button
						type="button"
						onClick={() => router.push('/contact?reason=Request%20a%20Demo')}
						className="w-full sm:w-auto self-stretch sm:self-start rounded-[12px] px-10 sm:px-14 md:px-16 min-w-0 sm:min-w-[260px] h-[52px] sm:h-[56px] font-ubuntu-medium text-[15px] text-white transition-opacity hover:opacity-90 cursor-pointer inline-flex items-center justify-center gap-3 border-none"
						style={{ background: '#1B3E54' }}
					>
						Book a demo
						<span className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-white/70">
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
								<path d="M7 17 17 7M7 7h10v10" />
							</svg>
						</span>
					</button>
				</div>
			</div>
		</Section>
	);
}

/* ------------------------------------------------------------------ */
/*  Price notes ticker                                                  */
/* ------------------------------------------------------------------ */
const TICKER_PHRASES = [
	'Residents and staff use the app at no extra cost',
	'Setup is currently free. Prices exclude VAT (7.5%).',
] as const;

function PriceTicker() {
	const sequence = Array.from({ length: 12 }, (_, i) => TICKER_PHRASES[i % TICKER_PHRASES.length]);

	return (
		<div className="w-full overflow-hidden mb-12 sm:mb-16 md:mb-24 h-16 sm:h-[104px]" style={{ background: 'rgba(206, 229, 237, 0.11)' }}>
			<div className="pricing-ticker flex h-full w-max items-center">
				{[0, 1].map((copy) => (
					<div key={copy} className="flex h-full items-center" aria-hidden={copy === 1}>
						{sequence.map((text, i) => (
							<span key={`${copy}-${i}`} className="flex items-center shrink-0">
								<span className="px-6 sm:px-10 text-sm md:text-base font-ubuntu-regular text-white/90 whitespace-nowrap">{text}</span>
								<span className="inline-block w-1.5 h-1.5 rounded-full bg-white/75 shrink-0" aria-hidden />
							</span>
						))}
					</div>
				))}
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/*  Feature check icons                                                 */
/* ------------------------------------------------------------------ */
function FeatureCheckCircle() {
	return <img src="/icons/check.svg" alt="" className="shrink-0 mt-0.5 w-5 h-5 object-contain" aria-hidden />;
}

function FeatureCheckSquare({ checked }: { checked: boolean }) {
	return (
		<span
			className="shrink-0 mt-0.5 inline-flex items-center justify-center w-[15px] h-[15px] rounded-[3px] border border-white/90 bg-transparent"
			aria-hidden
		>
			{checked && (
				<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
					<path d="m5 13 4 4L19 7" />
				</svg>
			)}
		</span>
	);
}

/* ------------------------------------------------------------------ */
/*  Features overlay (View Features)                                    */
/* ------------------------------------------------------------------ */
function FeaturesOverlay({
	plan,
	initialCheckedMap,
	onClose,
	onCta,
}: {
	plan: Plan;
	initialCheckedMap?: Record<string, boolean>;
	onClose: () => void;
	onCta: (checkedMap?: Record<string, boolean>) => void;
}) {
	const btnBg = plan.popular ? ORANGE : LP.accent;
	const btnColor = plan.popular ? '#FFFFFF' : LP.dark;
	const ctaLabel = plan.custom ? 'Calculate Total Cost' : plan.cta;
	const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
		if (plan.custom) {
			return (
				initialCheckedMap ??
				Object.fromEntries(plan.features.filter((f) => f.key).map((f) => [f.key!, !!f.checked || !!f.locked]))
			);
		}
		return Object.fromEntries(plan.features.map((f) => [f.label, !!f.checked]));
	});

	const toggleCustomFeature = (feat: PlanFeature) => {
		if (!feat.key || feat.locked) return;
		setCheckedMap((prev) => {
			const next = { ...prev };
			const turningOn = !prev[feat.key!];
			const group = feat.tierGroup;
			const tier = feat.tier;

			if (feat.kind === 'ai' && group && tier) {
				const inGroup = plan.features.filter((f) => f.tierGroup === group && f.key);
				if (turningOn) {
					if (tier === 3) {
						// Tier three is always standalone.
						for (const other of inGroup) {
							if (other.key) next[other.key] = other.key === feat.key;
						}
					} else {
						for (const other of inGroup) {
							if (other.tier === 3 && other.key) next[other.key] = false;
						}
						next[feat.key!] = true;
						// Tier two requires tier one.
						if (tier === 2) {
							const tier1 = inGroup.find((f) => f.tier === 1);
							if (tier1?.key) next[tier1.key] = true;
						}
					}
					return next;
				}

				next[feat.key!] = false;
				// Turning off tier one also clears tier two.
				if (tier === 1) {
					const tier2 = inGroup.find((f) => f.tier === 2);
					if (tier2?.key) next[tier2.key] = false;
				}
				return next;
			}

			next[feat.key!] = turningOn;
			return next;
		});
	};

	return (
		<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label={`${plan.name} features`}>
			<button type="button" className="absolute inset-0 bg-black/75 border-none cursor-pointer" aria-label="Close" onClick={onClose} />
			{/* Outer shell: badge lives here so overflow scroll on the card can't clip it */}
			<div className={`relative z-[1] w-full max-w-[360px] ${plan.popular ? 'pt-4' : ''}`}>
				{plan.popular && (
					<span
						className="absolute top-0 right-5 z-20 flex items-center justify-center text-[12px] leading-none font-ubuntu-regular text-white whitespace-nowrap px-4 h-9 pointer-events-none"
						style={{ background: ORANGE, borderRadius: 14 }}
					>
						Most Popular
					</span>
				)}
				<div
					className="relative max-h-[min(88vh,820px)] rounded-[24px] border flex flex-col shadow-2xl overflow-hidden"
					style={{
						background: '#323335',
						borderColor: plan.popular ? ORANGE : 'rgba(255,255,255,0.12)',
					}}
				>
					{/* Scrollable body */}
					<div className="flex-1 min-h-0 overflow-y-auto px-5 pt-7 sm:px-6 sm:pt-8">
						<div className={plan.popular ? 'pr-28' : ''}>
							<h3 className="text-[26px] font-ubuntu-regular text-white mb-1 leading-tight">{plan.name}</h3>
							<p className="text-[13px] font-ubuntu-regular text-white/50">{plan.subtitle}</p>
						</div>

						<div className="relative mt-5 mb-7">
							<div className="h-px w-full" style={{ background: ORANGE, opacity: 0.55 }} />
							<div
								className="absolute left-1/2 top-0 -translate-x-1/2 w-[28%] min-w-[72px] max-w-[100px] h-2 rounded-b-[5px]"
								style={{ background: ORANGE }}
								aria-hidden
							/>
						</div>

						<div className="text-center mb-7">
							{plan.showFrom && <p className="text-[10px] font-ubuntu-regular tracking-[0.14em] uppercase text-white/40 mb-1.5">From</p>}
							<p className="text-[40px] font-ubuntu-regular text-white leading-none mb-2">{plan.price}</p>
							<p className="text-[13px] font-ubuntu-regular" style={{ color: ORANGE }}>
								{plan.overlayDetail ?? plan.detail}
							</p>
							{plan.plusFee ? (
								<p className="text-[13px] font-ubuntu-medium text-white mt-1.5">{plan.plusFee}</p>
							) : null}
						</div>

						<button
							type="button"
							onClick={onClose}
							className="inline-flex items-center gap-1.5 text-[13px] font-ubuntu-regular text-white/65 hover:text-white transition-colors mb-4 self-start bg-transparent border-none p-0 cursor-pointer"
						>
							View Features
							<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
								<path d="m18 15-6-6-6 6" />
							</svg>
						</button>

						<ul className="flex flex-col gap-3 pb-4 list-none m-0 p-0">
							{plan.features.map((feat) => {
								if (plan.custom) {
									const featureKey = feat.key ?? feat.label;
									const isChecked = !!checkedMap[featureKey];
									const priceHint =
										typeof feat.price === 'number'
											? feat.kind === 'ai'
												? `${formatNaira(feat.price)}/mo`
												: `${formatNaira(feat.price)}/seat`
											: null;
									if (feat.locked) {
										return (
											<li key={featureKey} className="flex items-start gap-2.5 opacity-90">
												<FeatureCheckSquare checked />
												<span className="text-[13px] font-ubuntu-regular leading-snug text-white/80">{feat.label}</span>
											</li>
										);
									}
									return (
										<li key={featureKey}>
											<button
												type="button"
												onClick={() => toggleCustomFeature(feat)}
												className="w-full flex items-start gap-2.5 text-left bg-transparent border-none p-0 cursor-pointer"
												aria-pressed={isChecked}
											>
												<FeatureCheckSquare checked={isChecked} />
												<span className={`flex-1 text-[13px] font-ubuntu-regular leading-snug ${isChecked ? 'text-white/80' : 'text-white/50'}`}>
													{feat.label}
													{priceHint ? (
														<span className="block text-[11px] mt-0.5 text-white/40 tabular-nums">{priceHint}</span>
													) : null}
												</span>
											</button>
										</li>
									);
								}
								return (
									<li key={feat.label} className="flex items-start gap-2.5">
										<FeatureCheckCircle />
										<span className="text-[13px] font-ubuntu-regular leading-snug text-white/80">{feat.label}</span>
									</li>
								);
							})}
						</ul>

						{plan.footnote && (
							<p className="text-[12px] font-ubuntu-regular italic pb-2" style={{ color: ORANGE }}>
								{plan.footnote}
							</p>
						)}
					</div>

					{/* CTA always pinned at bottom of the card */}
					<div className="shrink-0 px-5 pb-6 pt-3 sm:px-6 sm:pb-7" style={{ background: '#323335' }}>
						<button
							type="button"
							onClick={() => onCta(plan.custom ? checkedMap : undefined)}
							className="w-full rounded-2xl px-5 py-3.5 font-ubuntu-regular text-sm transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center gap-2 border-none"
							style={{ background: btnBg, color: btnColor }}
						>
							{ctaLabel}
							<span className="inline-flex items-center justify-center w-6 h-6 rounded-full border" style={{ borderColor: plan.popular ? 'rgba(255,255,255,0.45)' : 'rgba(4,22,45,0.35)' }}>
								<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
									<path d="M7 17 17 7M7 7h10v10" />
								</svg>
							</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/*  Plan card                                                           */
/* ------------------------------------------------------------------ */
function PlanCard({ plan, onCta, onViewFeatures }: { plan: Plan; onCta: () => void; onViewFeatures: () => void }) {
	const btnBg = plan.popular ? ORANGE : LP.accent;
	const btnColor = plan.popular ? '#FFFFFF' : LP.dark;

	return (
		<div
			className="relative rounded-[20px] border px-5 py-7 md:px-6 md:py-9 flex flex-col h-full min-h-[420px] md:min-h-[480px] overflow-visible"
			style={{
				background: '#0F1D32',
				borderColor: plan.popular ? ORANGE : 'rgba(255,255,255,0.06)',
			}}
		>
			{/* Most Popular — overlaps top-right edge (~50% outside card) */}
			{plan.popular && (
				<span
					className="absolute -top-3.5 right-3 sm:right-5 z-10 flex items-center justify-center text-[11px] sm:text-[12px] leading-none font-ubuntu-medium text-white whitespace-nowrap px-4 sm:px-0 w-auto sm:w-[205px] h-9 sm:h-[41px]"
					style={{ background: ORANGE, borderRadius: 16 }}
				>
					Most Popular
				</span>
			)}

			{/* Title + subtitle */}
			<div className={plan.popular ? 'pr-28 sm:pr-24' : ''}>
				<h3 className="text-2xl md:text-[28px] font-ubuntu-regular text-white mb-1">{plan.name}</h3>
				<p className="text-sm font-ubuntu-regular text-white/45">{plan.subtitle}</p>
			</div>

			{/* Divider: thin orange line + centered tab hanging below */}
			<div className="relative mt-6 mb-9">
				<div className="h-px w-full" style={{ background: ORANGE, opacity: 0.45 }} />
				<div
					className="absolute left-1/2 top-0 -translate-x-1/2 w-[30%] min-w-[88px] max-w-[112px] h-2.5 rounded-b-[6px]"
					style={{ background: ORANGE }}
					aria-hidden
				/>
			</div>

			{/* Price: every paid plan leads with ₦630 per user per month */}
			<div className="text-center mb-10 flex-1 flex flex-col justify-center">
				{plan.showFrom && <p className="text-[10px] font-ubuntu-regular tracking-[0.14em] uppercase text-white/40 mb-1.5">From</p>}
				<p className="text-4xl md:text-[42px] font-ubuntu-regular text-white leading-none mb-2">{plan.price}</p>
				<p className="text-sm font-ubuntu-regular" style={{ color: ORANGE }}>
					{plan.detail}
				</p>
				{plan.plusFee ? (
					<p className="text-sm font-ubuntu-medium text-white mt-2">{plan.plusFee}</p>
				) : null}
			</div>

			{/* View features */}
			<button
				type="button"
				onClick={onViewFeatures}
				className="inline-flex items-center gap-1.5 text-sm font-ubuntu-regular text-white/70 hover:text-white transition-colors mb-5 self-start bg-transparent border-none p-0 cursor-pointer"
			>
				View Features
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
					<path d="m9 18 6-6-6-6" />
				</svg>
			</button>

			{/* CTA */}
			<button
				type="button"
				onClick={onCta}
				className="w-full rounded-2xl px-5 py-3.5 font-ubuntu-regular text-sm transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center gap-2 border-none"
				style={{ background: btnBg, color: btnColor }}
			>
				{plan.cta}
				<span className="inline-flex items-center justify-center w-6 h-6 rounded-full border" style={{ borderColor: plan.popular ? 'rgba(255,255,255,0.45)' : 'rgba(4,22,45,0.35)' }}>
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
						<path d="M7 17 17 7M7 7h10v10" />
					</svg>
				</span>
			</button>
		</div>
	);
}
