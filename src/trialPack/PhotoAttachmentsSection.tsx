import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { AppLanguage } from '../types/journal';
import { compressAndSavePhoto, loadPhotoBlob } from './photoStorage';
import { getTrialPackTranslations } from './trialPackTranslations';
import { PhotoAttachmentMeta } from './trialPackTypes';

interface PhotoAttachmentsSectionProps {
  language: AppLanguage;
  photos: PhotoAttachmentMeta[];
  editable?: boolean;
  onAddPhoto?: (meta: PhotoAttachmentMeta) => void;
  onRemovePhoto?: (id: string) => void;
  onUpdateCaption?: (id: string, caption: string) => void;
}

const PhotoThumb: React.FC<{
  photo: PhotoAttachmentMeta;
  editable?: boolean;
  onOpen: (url: string, photo: PhotoAttachmentMeta) => void;
  onRemove?: (id: string) => void;
  onUpdateCaption?: (id: string, caption: string) => void;
  captionPlaceholder: string;
}> = ({ photo, editable, onOpen, onRemove, onUpdateCaption, captionPlaceholder }) => {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    void loadPhotoBlob(photo.id).then((blob) => {
      if (!active || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1C2420]/10 bg-white dark:border-white/10 dark:bg-[#111614]">
      <div className="relative aspect-[4/3] w-full bg-[#1C2420]/[0.04] dark:bg-white/[0.04]">
        {url ? (
          <button
            type="button"
            onClick={() => onOpen(url, photo)}
            className="h-full w-full focus:outline-none"
          >
            <img
              src={url}
              alt={photo.caption || 'Attached reflection page'}
              className="h-full w-full object-cover"
            />
          </button>
        ) : (
          <div className="flex h-full items-center justify-center text-[11px] text-[#7A857F]">
            …
          </div>
        )}
        {editable && onRemove && (
          <button
            type="button"
            onClick={() => onRemove(photo.id)}
            aria-label="Remove photo"
            className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#111614]/70 text-white hover:bg-[#8C3B32]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      {editable && onUpdateCaption ? (
        <input
          type="text"
          value={photo.caption ?? ''}
          onChange={(e) => onUpdateCaption(photo.id, e.target.value)}
          placeholder={captionPlaceholder}
          className="w-full border-t border-[#1C2420]/8 bg-transparent px-2.5 py-1.5 text-[11px] text-[#1C2420] placeholder:text-[#8E9993] focus:outline-none dark:border-white/8 dark:text-[#F2F0E9]"
        />
      ) : (
        photo.caption && (
          <p className="border-t border-[#1C2420]/8 px-2.5 py-1.5 text-[11px] text-[#4F5A54] dark:border-white/8 dark:text-[#AAB5AE]">
            {photo.caption}
          </p>
        )
      )}
    </div>
  );
};

export const PhotoAttachmentsSection: React.FC<PhotoAttachmentsSectionProps> = ({
  language,
  photos,
  editable = false,
  onAddPhoto,
  onRemovePhoto,
  onUpdateCaption,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [viewer, setViewer] = useState<{ url: string; caption?: string } | null>(null);
  const tp = getTrialPackTranslations(language);

  if (!editable && (!photos || photos.length === 0)) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onAddPhoto) return;
    if (photos.length >= 6) {
      setError(tp.media.photoLimitNote);
      return;
    }
    setError('');
    setBusy(true);
    try {
      const meta = await compressAndSavePhoto(file);
      onAddPhoto(meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not attach image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#1C2420] dark:text-[#F2F0E9]">
            {tp.media.photosHeading}
          </p>
          {editable && (
            <p className="text-[11px] text-[#5E6A63] dark:text-[#9CA7A1]">
              {tp.media.photosDesc}
            </p>
          )}
        </div>

        {editable && onAddPhoto && photos.length < 6 && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#2E4A3E]/25 bg-[#2E4A3E]/[0.07] px-3 text-xs font-semibold text-[#2E4A3E] hover:bg-[#2E4A3E]/12 disabled:opacity-50 dark:border-[#C6B08E]/30 dark:bg-[#C6B08E]/12 dark:text-[#E5D4B8]"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{busy ? '…' : tp.media.addPhotoBtn}</span>
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#8C3B32] dark:text-[#E89B93]">
          {error}
        </p>
      )}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {photos.map((photo) => (
            <PhotoThumb
              key={photo.id}
              photo={photo}
              editable={editable}
              onOpen={(url, p) => setViewer({ url, caption: p.caption })}
              onRemove={onRemovePhoto}
              onUpdateCaption={onUpdateCaption}
              captionPlaceholder={tp.media.photoCaptionPlaceholder}
            />
          ))}
        </div>
      )}

      {viewer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0B0F0D]/90 p-4"
          onClick={() => setViewer(null)}
        >
          <button
            type="button"
            onClick={() => setViewer(null)}
            aria-label={tp.closeHub}
            className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img
            src={viewer.url}
            alt={viewer.caption || tp.media.photoViewerTitle}
            className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          {viewer.caption && (
            <p className="mt-3 max-w-lg text-center text-sm text-[#EBEAE4]">
              {viewer.caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
