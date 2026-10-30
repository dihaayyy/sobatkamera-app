"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LoaderCircle, MessageSquareWarning } from "lucide-react";
import { ApiError } from "@/lib/api";
import { orderService } from "@/services/order.service";

const ISSUE_MIN = 5;
const ISSUE_MAX = 150;
const DESCRIPTION_MAX = 2000;

const COMMON_ISSUES = [
  "Barang rusak atau tidak berfungsi",
  "Barang tidak sesuai deskripsi",
  "Kelengkapan kurang",
  "Barang belum diterima",
];

export default function ComplaintForm({
  type,
  orderId,
}: {
  type: "sewa" | "beli";
  orderId: string;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [issue, setIssue] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedIssue = issue.trim();
    if (trimmedIssue.length < ISSUE_MIN) {
      setError(`Tuliskan masalahnya minimal ${ISSUE_MIN} karakter.`);
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      await orderService.createComplaint(type, orderId, {
        issue: trimmedIssue,
        description: description.trim() || undefined,
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Komplain gagal dikirim.");
      setIsSaving(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-900 hover:border-gray-900"
      >
        <MessageSquareWarning className="h-4 w-4" />
        Ajukan Komplain
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="complaint-issue" className="mb-1.5 block text-sm font-medium text-gray-900">
          Apa masalahnya?
        </label>
        <div className="mb-2 flex flex-wrap gap-2">
          {COMMON_ISSUES.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setIssue(suggestion);
                setError("");
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                issue === suggestion
                  ? "border-black bg-black text-white"
                  : "border-gray-300 text-gray-700 hover:border-gray-900"
              }`}
            >
              {suggestion}
            </button>
          ))}
        </div>
        <input
          id="complaint-issue"
          value={issue}
          onChange={(event) => setIssue(event.target.value)}
          maxLength={ISSUE_MAX}
          placeholder="Ringkasan masalah"
          className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none focus:border-gray-900"
        />
      </div>

      <div>
        <label htmlFor="complaint-description" className="mb-1.5 block text-sm font-medium text-gray-900">
          Ceritakan lebih detail <span className="font-normal text-gray-400">(opsional)</span>
        </label>
        <textarea
          id="complaint-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          maxLength={DESCRIPTION_MAX}
          placeholder="Kapan masalahnya terjadi, bagian mana yang bermasalah, dan apa yang kamu harapkan dari toko."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
          Kirim Komplain
        </button>
        <button
          type="button"
          onClick={() => {
            setIsOpen(false);
            setError("");
          }}
          disabled={isSaving}
          className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Batal
        </button>
      </div>
    </form>
  );
}
