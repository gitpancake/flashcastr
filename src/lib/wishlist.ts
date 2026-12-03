export interface WishlistItem {
  invader_id: string;
  invader_name: string;
  photo_url: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  added_date: string;
  status: 'want_to_find' | 'alive' | 'dead';
}

export interface UserWishlist {
  fid: number;
  items: WishlistItem[];
  stats: {
    total_wanted: number;
    total_found: number;
    last_updated: string;
  };
}
