'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import LandingLayout, { LP } from '@/components/LandingLayout';
import { BodyText, Section, SectionHeading } from '@/components/HomeComponents';
import images from '@/lib/images';
import icons from '@/lib/icons';

/* ------------------------------------------------------------------ */
/*  Main page                                                             */
/* ------------------------------------------------------------------ */
export default function AboutPage() {
	const [activeTab, setActiveTab] = useState(0);

	useEffect(() => {
		document.title = 'About Us — GatePass';
	}, []);

	const tabs = [
		{
			label: 'Our Goal',
			image: images.fingerImage,
			content: (
				<>
					<p>
						We believe managing access to a property should be simple, secure, and accountable. GatePass helps properties and communities move beyond paper logbooks and manual visitor checks with a platform that connects residents, visitors, security teams, and property managers.
					</p>
					<p className="mt-4">
						From verifying visitors to keeping records of access activity, GatePass gives property managers better visibility and helps create safer, more organised environments.
					</p>
				</>
			),
		},
		{
			label: 'How We Work',
			image: images.howWeWork,
			content: (
				<>
					<p>GatePass brings everyone involved in managing a property together on one platform.</p>
					<p className="mt-4">
						Residents can register visitors and generate access passes before they arrive. At the gate, security teams verify visitor and resident passes, while access activity is recorded digitally. Property managers can oversee access activity, manage users, review incident reports, and share
						important announcements.
					</p>
					<p className="mt-4">With optional AI-powered tools, GatePass can also help identify unusual access patterns and provide insights that support better security decisions.</p>
				</>
			),
		},
		{
			label: 'Need to Get Started?',
			image: images.needToGetStarted,
			content: (
				<>
					<p>
						Getting started with GatePass is straightforward. Our team works with you to configure the platform, set up management accounts, onboard security teams, and help residents and other users get started.
					</p>
					<p className="mt-4">
						Whether you&apos;re looking to replace a manual logbook or improve how your property manages access and security, we can help you make the transition.
					</p>
					<p className="mt-4">Contact our team to schedule a demonstration and see how GatePass can work for your property.</p>
				</>
			),
		},
	];

	return (
		<LandingLayout>
			{/* Hero */}
			<Section className="pt-16 md:pt-24 mb-28" style={{ background: LP.dark }}>
				<div className="flex flex-col md:flex-row items-center gap-12 md:gap-16 pb-32 relative">
					<div className="flex-1">
						<SectionHeading className="mb-6 text-4xl md:text-7xl text-white font-inter-semibold text-center md:text-left">
							About <output className="font-inter-light">Us</output>
						</SectionHeading>
						<BodyText className="text-white font-ubuntu-light max-w-4xl text-center md:text-left">
							At GatePass, we believe that security should be an invisible, seamless part of your daily life—not a barrier to it. We are a next-generation security technology company dedicated to replacing the friction of manual &quot;paper-log&quot; security with a sophisticated,
							digital-first ecosystem designed for residential estates, corporate headquarters, and multi-tenant commercial properties.
						</BodyText>
					</div>
					<div className="flex justify-center absolute -bottom-16 md:bottom-0 md:right-0">
						<img src={images.globeImage} alt="About Us" className="mix-blend-lighten" />
					</div>
				</div>
			</Section>

			{/* Architecture of Trusted Access */}
			<Section className="py-16 md:pt-2" style={{ background: LP.dark }}>
				<div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
					<img src={images.shieldImage} alt="Architecture of Trusted Access" className="mix-blend-lighten flex-1 hidden md:block md:w-2/5" />

					<div className="flex-1 md:w-2/3">
						<SectionHeading className="mb-4 font-inter-semibold text-2xl md:text-4xl text-white text-center md:text-left">The Architecture of Trusted Access</SectionHeading>

						<div className="w-full mb-6 overflow-hidden">
							<img src={images.shieldImage} alt="Architecture of Trusted Access" className="mix-blend-lighten block md:hidden object-contain" />
						</div>

						<BodyText className="mb-3 text-[14px] md:text-base text-white font-ubuntu-light">
							In an era where security threats and data privacy are equally critical, GatePass offers a Zero-Trust Physical Security platform. We shift the paradigm from reactive gatekeeping to proactive verification, ensuring that every person crossing your perimeter is authorized by
							the only person who matters: You.
						</BodyText>
						<div className="space-y-2">
							{[
								'No more unexpected knocks. Hosts authorize guests before they arrive, creating a "red carpet" experience for friends and a digital firewall against intruders.',
								'Real-time push notifications and a permanent, encrypted audit trail mean you are never in the dark about who is in your community.',
								'Operational Intelligence: We use data to help facilities run better. Turning security logs into actionable insights.',
							].map((item, i) => (
								<div key={i} className="flex items-start gap-3">
									<span className="w-1.5 h-1.5 rounded-full mt-2.5 shrink-0" style={{ background: LP.accent }} />
									<span className="text-white text-[14px] md:text-lg leading-relaxed font-ubuntu-light">{item}</span>
								</div>
							))}
						</div>
					</div>
				</div>
			</Section>

			{/* The GatePass Way */}
			<Section className="py-10 md:py-24" style={{ background: LP.dark }}>
				<div className="flex justify-between flex-col md:flex-row md:items-center gap-10 md:gap-20">
					<div className="text-center md:text-left">
						<SectionHeading className="text-white text-xl! font-inter-semibold ">The GatePass Way</SectionHeading>
						<p className="text-white/70 text-[14px] md:text-base font-inter-light mx-auto">
							Most security systems focus on the gate. We <br /> focus on the handshake.
						</p>
					</div>

					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 flex-1 w-full gap-y-12 md:gap-y-auto">
						<div className="flex order-1 md:order-1 flex-col items-center justify-center">
							<div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 bg-[#D9D9D9]/5">
								<img src={icons.dbIcon} alt="" style={{ width: 50, height: 50, objectFit: 'contain' }} />
							</div>
							<p className="md:hidden font-inter-light text-sm text-center text-white">Encrypted, searchable digital databases.</p>
						</div>

						<div className="flex order-3 md:order-2 flex-col items-center justify-center">
							<div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 bg-[#D9D9D9]/5">
								<img src={icons.shieldIcon} alt="" style={{ width: 50, height: 50, objectFit: 'contain' }} />
							</div>
							<p className="md:hidden font-inter-light text-sm text-center text-white">Privacy-first design with role-based access.</p>
						</div>

						<div className="flex order-2 md:order-3 flex-col items-center justify-center">
							<div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 bg-[#D9D9D9]/5">
								<img src={icons.powerIcon} alt="" style={{ width: 50, height: 50, objectFit: 'contain' }} />
							</div>
							<p className="md:hidden font-inter-light text-sm text-center text-white"> Redis for high-speed visitor validation.</p>
						</div>

						<div className="flex order-4 md:order-4 flex-col items-center justify-center">
							<div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 bg-[#D9D9D9]/5">
								<img src={icons.aiIcon} alt="" style={{ width: 50, height: 50, objectFit: 'contain' }} />
							</div>
							<p className="md:hidden font-inter-light text-sm text-center text-white">AI-driven anomaly detection and analytics.</p>
						</div>
					</div>
				</div>
			</Section>

			{/* Our Goal */}
			<Section className="py-10 md:py-20" style={{ background: LP.dark }}>
				<div className="flex flex-col md:flex-row gap-8 md:gap-10">
					<div className="mt-5 flex md:flex-col text-sm md:text-lg! gap-4 justify-between md:justify-start">
						{tabs.map((tab, index) => (
							<h3 key={index} onClick={() => setActiveTab(index)} className={`mb-4 cursor-pointer font-inter-medium transition-colors duration-300 ${activeTab === index ? 'text-white' : 'text-[#D3D3D3]/50 hover:text-white'}`}>
								{tab.label}
							</h3>
						))}
					</div>

					<div className="flex-1 order-2 md:order-1">
						<img src={tabs[activeTab].image} alt="" className="w-full h-[220px] md:h-[300px] object-contain" />
					</div>

					<div className="flex-1 md:mt-10 order-1">
						<BodyText key={activeTab} className="text-white/80 font-ubuntu-light animate-fade-in">
							{tabs[activeTab].content}
						</BodyText>
					</div>
				</div>
			</Section>

			{/* CTA */}
			<Section className="pt-20 md:py-28 relative overflow-hidden">
				<div className="flex flex-col items-center relative z-10 text-center max-w-3xl mx-auto -mb-16">
					<SectionHeading className="mb-10 text-white font-inter-light text-xl md:text-5xl">Join the future of access control and give your residents the peace of mind they deserve.</SectionHeading>
					<Link href="/contact" className="rounded-2xl px-6 py-4 font-inter-medium border transition-all flex items-center gap-1 bg-accent hover:bg-white/5 text-primary hover:text-white hover:border-white">
						Send Us A Message
					</Link>
				</div>
				<div className="inset-0 md:opacity-90 h-96 -mb-32 md:-mb-52" style={{ background: LP.dark }}>
					<img src={images.horizonImage} alt="" style={{ width: '100%', height: '100%' }} className="mix-blend-lighten object-contain md:object-cover" />
				</div>
			</Section>
		</LandingLayout>
	);
}
