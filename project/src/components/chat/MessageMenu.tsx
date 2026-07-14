import { AnimatePresence, motion } from "framer-motion";
import {
  HiOutlineReply,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineClipboard,
  HiOutlineBookmark,
  HiOutlineStar,
  HiOutlineArrowCircleRight,
} from "react-icons/hi";
import type { Message } from "../../types";

export default function MessageMenu({
  menuFor,
  onClose,
  onAction,
  isOwn,
}: {
  menuFor: { msg: Message; x: number; y: number } | null;
  onClose: () => void;
  onAction: (action: string, msg: Message) => void;
  isOwn: boolean;
}) {
  return (
    <AnimatePresence>
      {menuFor && (
        <>
          <div className="fixed inset-0 z-40" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className="glass-card fixed z-50 w-48 overflow-hidden p-1"
            style={{
              left: Math.min(menuFor.x, window.innerWidth - 220),
              top: Math.min(menuFor.y, window.innerHeight - 320),
            }}
          >
            <MenuItem icon={<HiOutlineReply size={16} />} label="Reply" onClick={() => onAction("reply", menuFor.msg)} />
            <MenuItem icon={<HiOutlineClipboard size={16} />} label="Copy" onClick={() => onAction("copy", menuFor.msg)} />
            <MenuItem
              icon={<HiOutlineBookmark size={16} />}
              label={menuFor.msg.pinned ? "Unpin" : "Pin"}
              onClick={() => onAction("pin", menuFor.msg)}
            />
            <MenuItem
              icon={<HiOutlineStar size={16} />}
              label={menuFor.msg.starredBy.length ? "Unstar" : "Star"}
              onClick={() => onAction("star", menuFor.msg)}
            />
            <MenuItem icon={<HiOutlineArrowCircleRight size={16} />} label="Forward" onClick={() => onAction("forward", menuFor.msg)} />
            {isOwn && !menuFor.msg.deleted && (
              <>
                <MenuItem icon={<HiOutlinePencil size={16} />} label="Edit" onClick={() => onAction("edit", menuFor.msg)} />
                <MenuItem
                  icon={<HiOutlineTrash size={16} />}
                  label="Delete"
                  danger
                  onClick={() => onAction("delete", menuFor.msg)}
                />
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
        danger
          ? "text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10"
          : "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
