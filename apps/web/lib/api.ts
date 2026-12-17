const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

interface RequestOptions extends RequestInit {
  token?: string;
}

export async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers = {}, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const res = await fetch(url, {
      ...rest,
      headers: requestHeaders,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `API request failed with status ${res.status}`);
    }

    return data;
  } catch (err: any) {
    console.warn(`[API] Network request to ${url} encountered an error:`, err.message);
    throw err;
  }
}
