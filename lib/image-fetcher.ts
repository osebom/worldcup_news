export interface ImageResult {
  url: string;
  photographer: string;
  photographerUrl: string;
}

export async function findImage(searchQuery: string): Promise<ImageResult> {
  const unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
  
  if (!unsplashAccessKey) {
    // Return a placeholder if no API key
    return {
      url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&h=1050&fit=crop',
      photographer: 'Unsplash',
      photographerUrl: 'https://unsplash.com'
    };
  }
  
  try {
    const query = encodeURIComponent(`${searchQuery} football soccer`);
    const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=5&orientation=portrait`;
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Client-ID ${unsplashAccessKey}`
      }
    });
    
    if (!response.ok) {
      throw new Error('Unsplash API error');
    }
    
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const photo = data.results[0];
      return {
        url: `${photo.urls.raw}&w=800&h=1050&fit=crop`,
        photographer: photo.user.name,
        photographerUrl: photo.user.links.html
      };
    }
    
    // Fallback to generic football image
    return await findImage('football stadium');
    
  } catch (error) {
    console.error('Error fetching image:', error);
    
    // Fallback placeholder
    return {
      url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&h=1050&fit=crop',
      photographer: 'Unsplash',
      photographerUrl: 'https://unsplash.com'
    };
  }
}

// Alternative: Use Pexels as backup (also free)
export async function findImagePexels(searchQuery: string): Promise<ImageResult> {
  const pexelsApiKey = process.env.PEXELS_API_KEY;
  
  if (!pexelsApiKey) {
    return findImage(searchQuery); // Fallback to Unsplash
  }
  
  try {
    const query = encodeURIComponent(`${searchQuery} football`);
    const url = `https://api.pexels.com/v1/search?query=${query}&per_page=5&orientation=portrait`;
    
    const response = await fetch(url, {
      headers: {
        'Authorization': pexelsApiKey
      }
    });
    
    if (!response.ok) {
      throw new Error('Pexels API error');
    }
    
    const data = await response.json();
    
    if (data.photos && data.photos.length > 0) {
      const photo = data.photos[0];
      return {
        url: photo.src.large2x,
        photographer: photo.photographer,
        photographerUrl: photo.photographer_url
      };
    }
    
    return findImage(searchQuery); // Fallback to Unsplash
    
  } catch (error) {
    console.error('Error fetching from Pexels:', error);
    return findImage(searchQuery);
  }
}
