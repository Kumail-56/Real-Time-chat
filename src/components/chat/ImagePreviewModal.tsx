import { HiOutlineDownload, HiOutlineX } from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";
import type { Attachment } from "../../types";

export default function ImagePreviewModal({
  attachment,
  onClose,
}: {
  attachment: Attachment | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {attachment && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/90 p-6 backdrop-blur-md"
          onClick={onClose}
        >
          <button className="absolute right-6 top-6 text-white/80 hover:text-white" onClick={onClose}>
            <HiOutlineX size={28} />
          </button>
          <motion.img
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            src={attachment.url}
            alt={attachment.name}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <a
            href={attachment.url}
            download={attachment.name}
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-6 inline-flex btn-primary"
          >
            <HiOutlineDownload /> Download
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
