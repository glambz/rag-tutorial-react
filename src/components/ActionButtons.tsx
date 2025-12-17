interface ActionButtonsProps {
  onUpload: () => void;
  onTakePhoto: () => void;
}

export default function ActionButtons({ onUpload, onTakePhoto }: ActionButtonsProps) {
  return (
    <div className="flex gap-2 mt-2">
      <button
        onClick={onUpload}
        className={`px-4 py-2 rounded-full text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-800 dark:hover:bg-blue-700`}
      >
        Upload Photo
      </button>
      <button
        onClick={onTakePhoto}
        className={`px-4 py-2 rounded-full text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-800 dark:hover:bg-blue-700`}
      >
        Take Photo
      </button>
    </div>
  );
}
