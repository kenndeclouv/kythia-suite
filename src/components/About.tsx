import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';
import { useEffect, useState } from 'react';
import kythiaLogo from '../assets/kythia-app-logo.webp';

export function About() {
	const [version, setVersion] = useState<string>('0.1.0');

	useEffect(() => {
		getVersion()
			.then((v) => setVersion(v))
			.catch(() => {});
	}, []);

	return (
		<div className="w-full animate-in fade-in duration-500">
			<div className="space-y-12 pb-10 max-w-4xl">
				<section>
					<img
						src={kythiaLogo}
						alt="Kythia Logo"
						className="w-[128px] h-[128px] mb-4"
					/>

					<div className="flex items-center gap-4">
						<div>
							<h3 className="text-3xl font-extrabold tracking-tight text-foreground">
								Kythia Suite
							</h3>
							<p className="text-base text-muted-foreground font-medium mt-1">
								Version {version}
							</p>
						</div>
					</div>
				</section>

				<section className="space-y-6">
					<div className="space-y-4">
						<p className="leading-relaxed">
							Kythia Suite is a collection of powerful tools for Windows. Built
							with Rust and Tauri, it provides a seamless experience for your
							everyday workflows directly from a beautiful UI.
						</p>
						<p className="leading-relaxed">
							Designed as a sleek alternative to traditional, clunky utilities,
							Kythia Suite focuses on raw speed, privacy, and an unmatched user
							experience.
						</p>
					</div>

					<div className="border-t pt-6 flex flex-col space-y-2">
						<p className="text-foreground font-semibold">Useful links</p>
						<div className="flex flex-col space-y-1">
							<span
								onClick={() => openUrl('https://kenndeclouv.com')}
								className="text-primary hover:text-primary/80 transition-color duration-200 cursor-pointer"
							>
								kenndeclouv.com
							</span>
							<span
								onClick={() => openUrl('https://github.com/kenndeclouv')}
								className="text-primary hover:text-primary/80 transition-color duration-200 cursor-pointer"
							>
								github
							</span>
							<span
								onClick={() =>
									openUrl('https://github.com/kenndeclouv/kythia-suite')
								}
								className="text-primary hover:text-primary/80 transition-color duration-200 cursor-pointer"
							>
								view source
							</span>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
