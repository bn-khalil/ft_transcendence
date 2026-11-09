//@ts-nocheck
import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";

export default function ConfirmationDialog({
    title,
    message,
    onConfirm,
    onCancel,
}){
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div role="dialog"
                aria-modal="true"
                aria-labelledby="confirmation-title"
                aria-describedby="confirmation-message"
                className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
                >
                <h2 id="confirmation-title"
                    className="text-lg font-semibold text-gray-900">
                    {title}
                </h2>
                <p id="confirmation-message"
                    className="mt-2 text-sm text-gray-600">
                    {message}
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        autoFocus
                        className="rounded-lg border border-gray-300 px-4 py-2">
                        Cancel
                    </button>
                    <button 
                        type="button"
                        onClick={onConfirm}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700">
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}