import { useState, useCallback } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '../../api';
import type { ApiInscriptionDetail } from '../../api';
import { EpiDocEditor } from '../components/EpiDocEditor';
import { FloatingImageViewer } from '../components/FloatingImageViewer';
import './AdminEditorPage.css';

export default function AdminEditorPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [showImages, setShowImages] = useState(false);

  const numId = id ? Number(id) : null;

  const { data: inscription, isLoading, error } = useQuery<ApiInscriptionDetail>({
    queryKey: ['admin', 'inscriptions', 'detail', numId],
    queryFn: () => api.request<ApiInscriptionDetail>(`/inscriptions/${numId}/`),
    enabled: numId !== null,
    staleTime: 30_000,
  });

  const saveMutation = useMutation<unknown, ApiError, { xml: string; plainText: string }>({
    mutationFn: ({ xml, plainText }) =>
      api.update('/inscriptions/', numId!, {
        edition_xml: xml,
        edition_interpretive: plainText,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'inscriptions'] });
    },
  });

  const handleSave = useCallback(async (xml: string, plainText: string) => {
    await saveMutation.mutateAsync({ xml, plainText });
  }, [saveMutation]);

  if (!numId) return <Navigate to="/admin/inscriptions" replace />;

  if (isLoading) {
    return (
      <div className="editor-page">
        <div className="editor-loading">Loading inscription...</div>
      </div>
    );
  }

  if (error || !inscription) {
    return (
      <div className="editor-page">
        <div className="editor-error">
          <p>Failed to load inscription: {error?.message || 'Not found'}</p>
          <Link to="/admin/inscriptions">Back to inscriptions</Link>
        </div>
      </div>
    );
  }

  const images = inscription.images || [];
  const hasImages = images.length > 0;

  return (
    <div className="editor-page">
      {/* Header */}
      <div className="editor-page-header">
        <div className="editor-page-nav">
          <Link to="/admin/inscriptions" className="editor-back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Inscriptions
          </Link>
          <span className="editor-page-sep">/</span>
          <span className="editor-page-id">{inscription.xml_id}</span>
        </div>
        <div className="editor-page-title-row">
          <div>
            <h1 className="editor-page-title">
              TEI/EpiDoc Editor
              <span className="editor-page-subtitle">
                {inscription.title_en || inscription.title_hy || inscription.xml_id}
              </span>
            </h1>
            {inscription.location_display && (
              <p className="editor-page-location">{inscription.location_display}</p>
            )}
          </div>
          {hasImages && (
            <button
              className={`editor-images-toggle ${showImages ? 'active' : ''}`}
              onClick={() => setShowImages((v) => !v)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              {images.length} image{images.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      </div>

      {/* Floating image viewer */}
      {showImages && hasImages && (
        <FloatingImageViewer
          images={images}
          onClose={() => setShowImages(false)}
        />
      )}

      {/* Editor */}
      <EpiDocEditor
        inscriptionId={numId}
        xmlId={inscription.xml_id}
        initialXml={inscription.edition_xml || ''}
        onSave={handleSave}
        teiExportUrl={api.getInscriptionTeiUrl(numId)}
      />
    </div>
  );
}
