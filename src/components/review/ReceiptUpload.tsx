"use client";

import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon, Loader2, CheckCircle, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ReceiptUploadProps {
  onUploadComplete: (url: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

export function ReceiptUpload({
  onUploadComplete,
  onError,
  disabled = false,
}: ReceiptUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      // Validate file type
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file (JPEG, PNG, etc.)");
        onError?.("Invalid file type");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        onError?.("File too large");
        return;
      }

      setError(null);
      setIsUploading(true);
      setUploadProgress(0);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Simulate upload progress (in real app, this would be actual upload)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);

      try {
        // Upload to Cloudinary or your storage
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "venue_receipts");

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        clearInterval(progressInterval);

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();
        setUploadProgress(100);

        // Give a moment to show 100%
        setTimeout(() => {
          setIsUploading(false);
          onUploadComplete(data.url);
        }, 500);
      } catch (err) {
        clearInterval(progressInterval);
        setIsUploading(false);
        setError("Failed to upload image. Please try again.");
        onError?.("Upload failed");
        
        // For demo purposes, we'll use the local preview URL
        if (previewUrl) {
          onUploadComplete(previewUrl);
        }
      }
    },
    [onUploadComplete, onError, previewUrl]
  );

  const handleRemove = useCallback(() => {
    setPreviewUrl(null);
    setUploadProgress(0);
    setError(null);
  }, []);

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {previewUrl ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative"
          >
            <div className="relative rounded-xl overflow-hidden border-2 border-purple-500/50">
              <img
                src={previewUrl}
                alt="Receipt preview"
                className="w-full h-48 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              
              {/* Status overlay */}
              {isUploading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin mx-auto mb-2" />
                    <p className="text-white text-sm">Uploading... {uploadProgress}%</p>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                  <div className="flex gap-2">
                    <button
                      onClick={handleRemove}
                      className="p-2 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Success indicator */}
            {!isUploading && (
              <div className="absolute top-2 right-2 flex items-center gap-1 bg-green-500/90 px-2 py-1 rounded-full">
                <CheckCircle className="w-3 h-3 text-white" />
                <span className="text-white text-xs font-medium">Uploaded</span>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <label
              className={`
                flex flex-col items-center justify-center w-full h-32
                border-2 border-dashed rounded-xl cursor-pointer
                transition-all duration-200
                ${
                  disabled
                    ? "border-gray-600 bg-gray-800/30 cursor-not-allowed"
                    : "border-purple-500/30 hover:border-purple-500/60 hover:bg-purple-500/10"
                }
              `}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isUploading ? (
                  <>
                    <Loader2 className="w-8 h-8 text-purple-400 animate-spin mb-2" />
                    <p className="text-purple-400 text-sm">Uploading...</p>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-purple-500/20 rounded-full mb-2">
                      <Upload className="w-6 h-6 text-purple-400" />
                    </div>
                    <p className="text-gray-300 text-sm mb-1">
                      <span className="font-semibold text-purple-400">Click to upload</span> receipt
                    </p>
                    <p className="text-gray-500 text-xs">PNG, JPG up to 5MB</p>
                  </>
                )}
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
                disabled={disabled || isUploading}
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
          <X className="w-3 h-3" />
          {error}
        </p>
      )}

      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="mt-2">
          <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              initial={{ width: 0 }}
              animate={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Elite Review Badge Component
export function EliteReviewBadge({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const sizeClasses = {
    small: "px-2 py-0.5 text-[10px]",
    default: "px-3 py-1 text-xs",
    large: "px-4 py-1.5 text-sm",
  };

  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`
        inline-flex items-center gap-1 font-semibold rounded-full
        bg-gradient-to-r from-amber-500 to-yellow-400
        text-gray-900 shadow-lg shadow-amber-500/30
        ${sizeClasses[size]}
      `}
    >
      <span>★</span>
      Elite Reviewer
    </motion.span>
  );
}

// Write Review Form with Receipt Upload
interface WriteReviewFormProps {
  venueId: string;
  venueName: string;
  onSubmit: (data: { rating: number; comment: string; receiptUrl?: string }) => void;
  isSubmitting?: boolean;
}

export function WriteReviewForm({
  venueId,
  venueName,
  onSubmit,
  isSubmitting = false,
}: WriteReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [receiptUrl, setReceiptUrl] = useState<string | undefined>();
  const [showReceipt, setShowReceipt] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    
    onSubmit({
      rating,
      comment,
      receiptUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Your Rating <span className="text-red-400">*</span>
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              disabled={isSubmitting}
              className="p-2 transition-transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
            >
              <Star
                className={`w-8 h-8 ${
                  value <= rating
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-600 hover:text-gray-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Comment */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Your Review
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience at this venue..."
          disabled={isSubmitting}
          rows={4}
          className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Receipt Upload Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowReceipt(!showReceipt)}
          className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
        >
          <ImageIcon className="w-4 h-4" />
          {showReceipt ? "Hide receipt upload" : "Add receipt for verified review"}
        </button>

        {showReceipt && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            className="mt-4"
          >
            <p className="text-xs text-gray-400 mb-2">
              Upload your receipt to get the "Elite Reviewer" badge and help verify your visit
            </p>
            <ReceiptUpload
              onUploadComplete={setReceiptUrl}
              disabled={isSubmitting}
            />
          </motion.div>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={rating === 0 || isSubmitting}
        className="w-full py-3 px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold rounded-lg transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            Submit Review
            <CheckCircle className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
}
