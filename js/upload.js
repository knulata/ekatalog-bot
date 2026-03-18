/* ===== Cloudinary Upload Widget ===== */

const CLOUDINARY_CLOUD_NAME = 'dvt9k2x5w';
const CLOUDINARY_UPLOAD_PRESET = 'bangun_uploads';

function openUploadWidget(options) {
  return new Promise((resolve, reject) => {
    const widget = cloudinary.createUploadWidget(
      {
        cloudName: CLOUDINARY_CLOUD_NAME,
        uploadPreset: CLOUDINARY_UPLOAD_PRESET,
        sources: ['local', 'camera'],
        multiple: false,
        maxFileSize: 10000000, // 10MB
        resourceType: 'auto',
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'pdf'],
        language: 'id',
        text: {
          'id': {
            'or': 'atau',
            'menu': {
              'files': 'File Saya',
              'camera': 'Kamera'
            },
            'local': {
              'browse': 'Pilih File',
              'dd_title_single': 'Seret file ke sini'
            }
          }
        },
        styles: {
          palette: {
            window: '#FFFFFF',
            sourceBg: '#F4F4F5',
            windowBorder: '#90A0B3',
            tabIcon: '#075E54',
            inactiveTabIcon: '#69778A',
            menuIcons: '#075E54',
            link: '#075E54',
            action: '#25D366',
            inProgress: '#075E54',
            complete: '#25D366',
            error: '#CC0000',
            textDark: '#111B21',
            textLight: '#FFFFFF'
          }
        },
        ...(options || {})
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (result.event === 'success') {
          const info = result.info;
          resolve({
            url: info.secure_url,
            publicId: info.public_id,
            format: info.format,
            originalFilename: info.original_filename,
            mimeType: info.resource_type + '/' + info.format
          });
          widget.close();
        }
      }
    );
    widget.open();
  });
}

function showUploadButton(label, onUpload) {
  const btn = document.createElement('button');
  btn.className = 'upload-btn';
  btn.innerHTML = '📎 ' + (label || 'Upload Dokumen');
  btn.addEventListener('click', async () => {
    try {
      const result = await openUploadWidget();
      if (onUpload) onUpload(result);
    } catch (err) {
      console.error('Upload error:', err);
    }
  });

  const container = document.createElement('div');
  container.className = 'quick-replies';
  container.appendChild(btn);
  chatMessages.appendChild(container);
  scrollToBottom();
  return container;
}
