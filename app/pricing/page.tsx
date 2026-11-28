'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import LandingLayout, { LP } from '@/components/LandingLayout';
import { Section } from '@/components/HomeComponents';
import { useModal } from '@/components/ModalContext';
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
type Plan = {
	id: string;
	name: string;
	subtitle: string;
	price: string;
	showFrom?: boolean;
	detail: string;
	detailMuted?: string;
	cta: string;
	popular?: boolean;
	custom?: boolean;
	monthly?: number;
};

const plans: Plan[] = [
	{
		id: 'access',
		name: 'Access',
		subtitle: 'Get your gate started',
		price: 'FREE',
		detail: 'Up to 10 users',
		cta: 'Calculate Total Cost',
		monthly: 0,
	},
	{
		id: 'watch',
		name: 'Watch',
		subtitle: 'Get your gate started',
		price: '₦630',
		showFrom: true,
		detail: '+ ₦630 per user',
		detailMuted: 'per month',
		cta: 'Calculate Total Cost',
		monthly: 630,
	},
	{
		id: 'sentinel',
		name: 'Sentinel',
		subtitle: 'Get your gate started',
		price: '₦7,500',
		showFrom: true,
		detail: '+ ₦630 per user',
		detailMuted: 'per month',
		cta: 'Calculate Total Cost',
		popular: true,
		monthly: 7500,
	},
	{
		id: 'command',
		name: 'Command',
		subtitle: 'Get your gate started',
		price: '₦15,500',
		showFrom: true,
		detail: '+ ₦630 per user',
		detailMuted: 'per month',
		cta: 'Calculate Total Cost',
		monthly: 15500,
	},
	{
		id: 'custom',
		name: 'Custom',
		subtitle: 'Get your gate started',
		price: "Let's Build It",
		detail: 'for multi-site or special needs',
		cta: 'Select your features',
		custom: true,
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
		category: 'Features',
		rows: [
			{ feature: 'Personal access codes (renew monthly, photo shown at the gate)', values: [true, true, true, true] },
			{ feature: 'Guest codes, shared by WhatsApp or any app', values: [true, true, true, true] },
			{ feature: 'Households (estates) or departments (companies and schools)', values: [true, true, true, true] },
			{ feature: 'ID checks before users go live', values: [true, true, true, true] },
			{ feature: 'Access history', values: ['14 days', '30 days', '6 months', '1 year'] },
		],
	},
	{
		category: 'Management',
		rows: [
			{ feature: 'Saved guest contacts', values: [false, true, true, true] },
			{ feature: 'Advanced code controls (schedule ahead, date and time-of-day windows, freeze, extend)', values: [false, true, true, true] },
			{ feature: 'Incident reporting and review (12 categories)', values: [false, true, true, true] },
			{ feature: 'Broadcasts and announcements', values: [false, true, true, true] },
		],
	},
	{
		category: 'AI Security',
		rows: [
			{ feature: 'Anomaly detection', values: [false, false, 'Flags', 'Flags + written report'] },
			{ feature: 'Incident summary', values: [false, false, 'Statistics', 'Statistics'] },
			{ feature: 'Time-pattern (temporal) anomaly detection', values: [false, false, false, true] },
			{ feature: 'Real-time security alerts', values: [false, false, false, true] },
		],
	},
	{
		category: 'Support',
		rows: [{ feature: 'Priority support', values: [false, false, false, true] }],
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
		a: 'No. Only the estate, company or school is billed. Residents, staff and guards use the app at no extra cost.',
	},
	{
		q: 'What counts as a user?',
		a: 'Anyone with a GatePass login counts as a user — typically admins, residents, staff or guards registered on your organisation.',
	},
	{
		q: 'Is there a setup fee?',
		a: 'Setup is currently free. You only pay for your plan and any AI tools you choose from the Marketplace.',
	},
	{
		q: 'What do I get on the free plan?',
		a: 'Access is free for up to 10 users with core visitor logging and directory features. Upgrade anytime as you grow.',
	},
	{
		q: 'Why do Sentinel and Command have a fixed fee?',
		a: 'The fixed fee covers the plan tier and included capacity. You then pay the per-user rate for each active seat on top.',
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
		a: 'Yes. Buy single AI features from the in-app AI Marketplace when you need them, on any plan including the free one.',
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
		a: 'No. All prices are in Nigerian naira and exclude VAT.',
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

function resolvePlan(users: number): { plan: Plan; perUser: number; total: number } {
	if (users <= 10) return { plan: plans[0], perUser: 0, total: 0 };
	if (users <= 100) return { plan: plans[1], perUser: PER_USER, total: 630 + users * PER_USER };
	if (users <= 300) return { plan: plans[2], perUser: PER_USER, total: 7500 + users * PER_USER };
	return { plan: plans[3], perUser: PER_USER, total: 15500 + users * PER_USER };
}

function formatNaira(amount: number) {
	if (amount === 0) return 'FREE';
	return `₦${amount.toLocaleString('en-NG')}`;
}

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */
export default function PricingPage() {
	const { open } = useModal();
	const router = useRouter();
	const [users, setUsers] = useState(10);
	const [openFaq, setOpenFaq] = useState<number | null>(0);

	const estimate = useMemo(() => resolvePlan(users), [users]);
	const displayPrice = estimate.perUser === 0 ? 'FREE' : formatNaira(estimate.perUser);
	const userPct = ((users - 1) / (500 - 1)) * 100;

	useEffect(() => {
		document.title = 'Pricing — GatePass';
	}, []);

	const handleCta = (plan: Plan) => {
		if (plan.custom) {
			router.push('/contact');
			return;
		}
		open();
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
						Pay per user, add AI tools when you need them. Residents and staff never pay.
					</p>
				</div>

				<div className="mx-auto w-full max-w-[1580px]">
					{/* Top row — 3 plans */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5 pt-4">
						{plans.slice(0, 3).map((plan) => (
							<PlanCard key={plan.id} plan={plan} onCta={() => handleCta(plan)} />
						))}
					</div>

					{/* Bottom row — 2 plans, centered */}
					<div className="grid grid-cols-1 md:grid-cols-6 gap-5">
						{plans.slice(3).map((plan, i) => (
							<div key={plan.id} className={i === 0 ? 'md:col-span-2 md:col-start-2' : 'md:col-span-2 md:col-start-4'}>
								<PlanCard plan={plan} onCta={() => handleCta(plan)} />
							</div>
						))}
					</div>
				</div>
			</Section>

			{/* ========================================================= */}
			{/*  PRICE NOTES TICKER                                        */}
			{/* ========================================================= */}
			<PriceTicker />

			{/* ========================================================= */}
			{/*  CALCULATOR                                                */}
			{/* ========================================================= */}
			<div className="w-full pb-16 md:pb-28 px-4 sm:px-5 md:px-10">
				<div
					className="mx-auto w-full max-w-[1520px] rounded-[12px] p-5 sm:p-7 md:p-10 lg:p-[48px] md:min-h-[900px] flex flex-col justify-center"
					style={{ background: 'rgba(26, 45, 66, 0.44)' }}
				>
					<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(280px,42%)] gap-5 sm:gap-7 lg:gap-10 items-stretch w-full">
						{/* Left */}
						<div className="flex flex-col min-w-0">
							<div className="mb-6 md:mb-9">
								<h2 className="text-[24px] sm:text-[26px] md:text-[34px] font-ubuntu-regular text-white mb-3 leading-[1.25]">
									Calculate Your GatePass Cost.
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
												max={500}
												value={users}
												onChange={(e) => setUsers(Number(e.target.value))}
												className="pricing-user-slider w-full cursor-pointer"
												style={{
													background: `linear-gradient(to right, #407E70 0%, #407E70 ${userPct}%, #1E293B ${userPct}%, #1E293B 100%)`,
												}}
												aria-label="Number of users"
											/>
											<div className="flex justify-between mt-3">
												<span className="text-[10px] font-ubuntu-medium tracking-[0.08em] uppercase text-[#8FA3B5]">1 User</span>
												<span className="text-[10px] font-ubuntu-medium tracking-[0.08em] uppercase text-[#8FA3B5]">500 Users</span>
											</div>
										</div>
										<div
											className="shrink-0 w-[64px] h-[64px] sm:w-[76px] sm:h-[76px] rounded-[10px] border flex items-center justify-center"
											style={{ background: 'rgba(14,43,79,0.5)', borderColor: 'rgba(206,229,237,0.32)' }}
										>
											<span className="text-[24px] sm:text-[28px] font-ubuntu-medium text-white tabular-nums leading-none">{users}</span>
										</div>
									</div>
								</div>
							</div>
						</div>

						{/* Right summary */}
						<div className="w-full flex flex-col h-full px-5 py-7 sm:px-7 sm:py-8 md:px-9 md:py-9" style={{ background: '#0E2B4F', borderRadius: 20 }}>
							<div className="flex items-center gap-2 mb-7 sm:mb-9">
								<p className="text-[12px] font-ubuntu-medium tracking-[0.12em] uppercase" style={{ color: '#5DBE9D' }}>
									Plan: {estimate.plan.name}
								</p>
								<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5DBE9D" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
									<path d="M12 20h9" />
									<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
								</svg>
							</div>

							<div className="mb-7 sm:mb-9">
								<p className="text-[28px] sm:text-[34px] font-ubuntu-bold text-white leading-none mb-2">
									{users} <span className="text-[20px] sm:text-[24px] font-ubuntu-bold">Users</span>
								</p>
								<p className="text-[13px] font-ubuntu-regular text-[#8FA3B5]">Selected Number of Users</p>
							</div>

							<div className="mb-7 sm:mb-9">
								<p className="text-[36px] sm:text-[46px] font-ubuntu-bold text-white leading-none mb-2">{displayPrice}</p>
								<p className="text-[13px] font-ubuntu-regular text-[#8FA3B5]">Cost per user per month</p>
							</div>

							<div className="h-px w-full mb-5 bg-white/25" />

							<p className="text-[13px] font-ubuntu-regular leading-relaxed text-[#8FA3B5] mb-8">
								Residents and staff never pay. Setup is currently free.
								<br />
								Prices exclude VAT
							</p>

							<button
								type="button"
								onClick={() => handleCta(estimate.plan)}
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
					{/* Incident Summary */}
					<div className="rounded-[16px] sm:rounded-[20px] overflow-hidden bg-[#F6FAFC] flex flex-col min-h-[400px] sm:min-h-[480px] md:min-h-[560px]">
						<div className="px-5 pt-6 sm:px-8 sm:pt-8 md:px-10 md:pt-10">
							<p className="text-[13px] font-ubuntu-medium mb-2" style={{ color: ORANGE }}>
								AI Tool
							</p>
							<h3 className="text-[24px] sm:text-[26px] md:text-[32px] font-ubuntu-bold text-[#0A1628] leading-tight mb-3">
								Incident Summary Report
							</h3>
							<p className="text-[#6B7C8F] font-ubuntu-regular text-[14px] md:text-[15px] leading-relaxed max-w-md">
								See unusual patterns, understand user behavior, and uncover hidden insights all from your dashboard.
							</p>
						</div>
						<div className="flex-1 flex items-end justify-center px-3 pb-2 sm:px-4 md:px-6">
							<img
								src={images.incidentSummaryIllust}
								alt="Incident Summary Report illustration"
								className="w-full max-w-[460px] object-contain object-bottom"
							/>
						</div>
					</div>

					{/* AI Marketplace */}
					<div
						className="rounded-[16px] sm:rounded-[20px] overflow-hidden px-5 py-7 sm:px-8 sm:py-9 md:px-12 md:py-12 flex flex-col min-h-0 sm:min-h-[480px] md:min-h-[560px]"
						style={{ background: '#E46A45' }}
					>
						<p className="text-[15px] md:text-[16px] font-ubuntu-medium text-white mb-3">
							Smarter security, on demand.
						</p>
						<h3 className="text-[28px] sm:text-[32px] md:text-[40px] font-ubuntu-bold text-white leading-[1.15] mb-4">
							AI Marketplace
						</h3>
						<p className="text-white font-ubuntu-regular text-[15px] md:text-[16px] leading-[1.55] mb-6 sm:mb-8 max-w-[440px]">
							Need one AI tool without upgrading your whole plan? Buy it on its own from the in-app AI Marketplace. Available on every plan, including the free one.
						</p>

						<div className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-3 sm:gap-y-3 mb-8 sm:mb-10">
							{[
								'Incident Summary Report',
								'Anomaly Detection',
								'Access Volume Prediction',
								'Temporary Anomaly Detection',
								'Exploratory Data Analysis',
							].map((item) => (
								<span
									key={item}
									className="inline-flex items-center rounded-full border border-white px-3 py-2 sm:px-4 sm:py-2.5 text-[12px] sm:text-[13px] md:text-[14px] font-ubuntu-medium text-white"
								>
									{item}
								</span>
							))}
							<span className="inline-flex items-center text-[13px] md:text-[14px] font-ubuntu-medium text-white">
								+ more
							</span>
						</div>

						<p className="text-white font-ubuntu-regular text-[13px] md:text-[14px] mb-5 mt-auto">
							Each tool is priced separately. See prices in the app.
						</p>

						<button
							type="button"
							onClick={open}
							className="w-full sm:w-auto self-stretch sm:self-start rounded-[12px] px-14 sm:px-16 md:px-[72px] min-w-0 sm:min-w-[280px] h-[52px] sm:h-[56px] md:h-[60px] font-ubuntu-medium text-[15px] text-white transition-opacity hover:opacity-90 cursor-pointer inline-flex items-center justify-center gap-3 border-none"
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
					{/* Left column — formula grows so bottoms align with the right list */}
					<div className="flex flex-col gap-5 md:gap-6 h-full">
						{/* Formula card */}
						<div
							className="rounded-[20px] sm:rounded-[24px] px-5 pt-6 pb-4 sm:px-7 sm:pt-7 md:px-8 md:pt-8 md:pb-5 flex flex-col overflow-hidden flex-1 basis-0 min-h-[220px] sm:min-h-[260px]"
							style={{ background: '#3D7A6E' }}
						>
							<p className="text-white font-ubuntu-medium text-[15px] sm:text-[16px] md:text-[18px] leading-snug max-w-[280px]">
								Number of users × Per-user rate +
								<br />
								The plan&apos;s fixed fee
							</p>
							<p className="text-white font-ubuntu-bold text-[20px] sm:text-[22px] md:text-[26px] mt-2 mb-4">= Monthly bill</p>
							<div className="mt-auto flex justify-center items-end flex-1 min-h-0">
								<img src={images.calculatorIllust} alt="" className="w-full max-w-[280px] sm:max-w-[320px] max-h-full object-contain object-bottom" aria-hidden />
							</div>
						</div>

						{/* Example pricing card — content height only */}
						<div className="rounded-[20px] sm:rounded-[24px] px-5 py-6 sm:px-7 sm:py-7 md:px-8 md:py-8 shrink-0" style={{ background: '#152F3E' }}>
							<p className="text-white font-ubuntu-semibold text-[16px] md:text-[17px] mb-2">See how the numbers work</p>
							<p className="text-white/65 font-ubuntu-regular text-[13px] md:text-[14px] leading-relaxed mb-6">
								Example: Community with 75 members. Your community pays for its users.
							</p>
							<div className="h-px w-full mb-5" style={{ background: 'rgba(255,255,255,0.12)' }} />
							<div className="grid grid-cols-3 gap-2 sm:gap-4">
								{[
									{ plan: 'Watch', price: '₦47,250' },
									{ plan: 'Sentinel', price: '₦54,750' },
									{ plan: 'Command', price: '₦62,750' },
								].map((tier) => (
									<div key={tier.plan} className="min-w-0">
										<p className="text-white/55 font-ubuntu-regular text-[11px] sm:text-[12px] md:text-[13px] mb-1.5 truncate">{tier.plan}</p>
										<p className="text-white font-ubuntu-semibold text-[13px] sm:text-[15px] md:text-[16px] leading-none mb-1 tabular-nums">{tier.price}</p>
										<p className="text-white/55 font-ubuntu-regular text-[11px] sm:text-[12px] leading-none">/ month</p>
									</div>
								))}
							</div>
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
								title: '04 Residents and staff never pay',
								body: 'Only the organisation is billed. Setup is currently free, and payments are handled securely by Paystack.',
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
			<Section className="pb-20 md:pb-28">
				<div
					className="max-w-[1060px] mx-auto rounded-[16px] sm:rounded-[20px] px-4 pt-8 pb-5 sm:px-6 sm:pt-10 sm:pb-6 md:px-14 md:pt-14 md:pb-8"
					style={{ background: '#152233' }}
				>
					<div className="text-center mb-8 sm:mb-10 md:mb-12">
						<p className="text-[14px] md:text-[15px] font-ubuntu-medium mb-3" style={{ color: '#5DBE9D' }}>
							Everything else you need to know.
						</p>
						<h2 className="text-[24px] sm:text-[28px] md:text-[40px] font-ubuntu-bold leading-tight text-white">
							Frequently Asked Questions.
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
						onClick={open}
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
/*  Price notes ticker                                                  */
/* ------------------------------------------------------------------ */
const TICKER_PHRASES = ['Residents never pay', 'All prices are in Nigerian naira and exclude VAT.'] as const;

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
/*  Plan card                                                           */
/* ------------------------------------------------------------------ */
function PlanCard({ plan, onCta }: { plan: Plan; onCta: () => void }) {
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

			{/* Price */}
			<div className="text-center mb-10 flex-1 flex flex-col justify-center">
				{plan.showFrom && <p className="text-[10px] font-ubuntu-regular tracking-[0.14em] uppercase text-white/40 mb-1.5">From</p>}
				<p className="text-4xl md:text-[42px] font-ubuntu-regular text-white leading-none mb-2">{plan.price}</p>
				{plan.detailMuted ? (
					<p className="text-sm font-ubuntu-regular leading-snug">
						<span className="text-white">{plan.detail}</span>
						<br />
						<span style={{ color: ORANGE }}>{plan.detailMuted}</span>
					</p>
				) : (
					<p className="text-sm font-ubuntu-regular" style={{ color: ORANGE }}>
						{plan.detail}
					</p>
				)}
			</div>

			{/* View features */}
			<a href="#compare" className="inline-flex items-center gap-1.5 text-sm font-ubuntu-regular text-white/70 hover:text-white transition-colors mb-5 self-start">
				View Features
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
					<path d="m9 18 6-6-6-6" />
				</svg>
			</a>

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
