'use client'

interface ExerciseVideoModalProps {
  name: string
  url: string
  onClose: () => void
}

export default function ExerciseVideoModal({ name, url, onClose }: ExerciseVideoModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(61,43,26,0.7)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl p-5"
        style={{ backgroundColor: '#faf3e0', border: '1px solid rgba(180,140,80,0.4)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center font-bold text-[#5c3317] hover:bg-[#e8d9bc] transition-all"
          style={{ fontSize: '18px' }}
          aria-label="Close"
        >
          ×
        </button>

        {/* Heading */}
        <h2 className="text-base font-black text-[#5c3317] mb-4 pr-8">
          🎬 {name}
        </h2>

        {/* Video embed */}
        <div className="rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
          <iframe
            src={url}
            title={name}
            width="100%"
            height="100%"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ border: 'none', display: 'block' }}
          />
        </div>
      </div>
    </div>
  )
}
