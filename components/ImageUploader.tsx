import React, { useCallback } from 'react';

interface ImageUploaderProps {
  label: string;
  imageSrc: string | null;
  onImageSelected: (file: File, result: string) => void;
  color: 'blue' | 'purple';
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, imageSrc, onImageSelected, color }) => {
  
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageSelected(file, reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  }, [onImageSelected]);

  const borderColor = color === 'blue' ? 'border-blue-500/50 hover:border-blue-400' : 'border-purple-500/50 hover:border-purple-400';
  const bgColor = color === 'blue' ? 'bg-blue-500/10' : 'bg-purple-500/10';
  const textColor = color === 'blue' ? 'text-blue-400' : 'text-purple-400';

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider pl-1">
        {label}
      </label>
      
      <div className={`
        relative w-full h-32 md:h-40 border-2 border-dashed rounded-xl 
        flex flex-col items-center justify-center overflow-hidden transition-all
        cursor-pointer group ${borderColor} ${bgColor}
      `}>
        {imageSrc ? (
          <img 
            src={imageSrc} 
            alt="Preview" 
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-center p-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-8 h-8 ${textColor}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <span className={`text-sm ${textColor}`}>Click to upload</span>
          </div>
        )}
        
        <input 
          type="file" 
          accept="image/*" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};

export default ImageUploader;
