import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

import { toast } from 'sonner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GamificationProvider } from './hooks/useGamification';

// Intercept toast calls to use macOS style format (Title + Description)
const originalSuccess = toast.success;
const originalError = toast.error;
const originalInfo = toast.info;
const originalWarning = toast.warning;

type ToastData = Record<string, unknown> & {
	icon?: React.ReactNode;
	description?: React.ReactNode;
};

const wrapIcon = (icon: React.ReactNode) => {
	if (icon) {
		return (
			<div className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-white text-[18px] shadow-sm [&_svg]:size-[18px]">
				{icon}
			</div>
		);
	}
	return icon;
};

interface ToastMethods {
	success: (msg: string | React.ReactNode, data?: ToastData) => string | number;
	error: (msg: string | React.ReactNode, data?: ToastData) => string | number;
	info: (msg: string | React.ReactNode, data?: ToastData) => string | number;
	warning: (msg: string | React.ReactNode, data?: ToastData) => string | number;
}

(toast as unknown as ToastMethods).success = (
	msg: string | React.ReactNode,
	data?: ToastData,
) => {
	const newData = { ...data };
	if (newData.icon) newData.icon = wrapIcon(newData.icon);
	if (typeof msg === 'string' && !newData.description)
		return originalSuccess('Success', { ...newData, description: msg });
	return originalSuccess(msg, newData);
};
(toast as unknown as ToastMethods).error = (
	msg: string | React.ReactNode,
	data?: ToastData,
) => {
	const newData = { ...data };
	if (newData.icon) newData.icon = wrapIcon(newData.icon);
	if (typeof msg === 'string' && !newData.description)
		return originalError('Error', { ...newData, description: msg });
	return originalError(msg, newData);
};
(toast as unknown as ToastMethods).info = (
	msg: string | React.ReactNode,
	data?: ToastData,
) => {
	const newData = { ...data };
	if (newData.icon) newData.icon = wrapIcon(newData.icon);
	if (typeof msg === 'string' && !newData.description)
		return originalInfo('Info', { ...newData, description: msg });
	return originalInfo(msg, newData);
};
(toast as unknown as ToastMethods).warning = (
	msg: string | React.ReactNode,
	data?: ToastData,
) => {
	const newData = { ...data };
	if (newData.icon) newData.icon = wrapIcon(newData.icon);
	if (typeof msg === 'string' && !newData.description)
		return originalWarning('Warning', { ...newData, description: msg });
	return originalWarning(msg, newData);
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
	<React.StrictMode>
		<ErrorBoundary>
			<GamificationProvider>
				<App />
			</GamificationProvider>
		</ErrorBoundary>
	</React.StrictMode>,
);
