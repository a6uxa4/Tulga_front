type UploadResponse = { files?: { url: string }[]; message?: string };

export function uploadFiles(files: File[], onProgress?: (percent: number) => void): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (!onProgress || !event.lengthComputable || event.total <= 0) return;
      onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onerror = () => reject(new Error('Не удалось загрузить файл'));
    xhr.onload = () => {
      let payload: UploadResponse = {};
      try {
        payload = JSON.parse(xhr.responseText) as UploadResponse;
      } catch {
        payload = {};
      }
      if (xhr.status >= 200 && xhr.status < 300 && payload.files?.length) {
        resolve(payload.files.map((file) => file.url));
        return;
      }
      reject(new Error(payload.message || 'Не удалось загрузить файл'));
    };
    xhr.send(body);
  });
}
