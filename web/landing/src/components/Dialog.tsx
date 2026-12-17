import { X } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef } from "react";
import { useLocale } from "../i18n/LocaleContext";
import "./Dialog.css";

export function Dialog({
	title,
	close,
	name,
	children,
}: {
	title: string;
	close: () => void;
	name: string;
	children: ReactNode;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	const { messages } = useLocale();
	useLayoutEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		dialog.showModal();
		const overflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			dialog.close();
			document.body.style.overflow = overflow;
		};
	}, []);
	return (
		<dialog
			ref={ref}
			className={`panel ${name}`}
			aria-labelledby="panel-title"
			onCancel={close}
			onPointerDown={(e) => {
				if (e.target === e.currentTarget) close();
			}}
		>
			<div className="panel-inner">
				<div className="panel-head">
					<h2 id="panel-title">{title}</h2>
					<button
						type="button"
						aria-label={messages.lightbox.close}
						onClick={close}
					>
						<X size={19} />
					</button>
				</div>
				{children}
			</div>
		</dialog>
	);
}
