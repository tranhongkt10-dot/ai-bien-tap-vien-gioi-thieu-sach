import { SchoolLibrarySettings, DEFAULT_LIBRARY_SETTINGS, PRESET_SCHOOLS, PRESET_LIBRARIANS } from '../types';

const STORAGE_KEY = 'ai_library_school_settings_v2';
const SETTINGS_CHANGE_EVENT = 'library_settings_changed';

export function getSavedLibrarySettings(): SchoolLibrarySettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      let schoolName = (parsed.schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName).trim();
      let librarianName = (parsed.librarianName || DEFAULT_LIBRARY_SETTINGS.librarianName).trim();

      // Migrate legacy school names
      if (schoolName === 'Trường TH Nguyễn Bỉnh Khiêm' || schoolName === 'Trường Nguyễn Bỉnh Khiêm' || schoolName === 'Trường TH Tô Hiệu') {
        schoolName = 'Trường Tiểu học Tô Hiệu';
      }

      // Automatically pair if default mismatch
      if (librarianName === 'Nguyễn Thị Ánh Hồng' && (schoolName === 'Trường TH Trần Quốc Toản' || schoolName === 'Trường Tiểu học Trần Quốc Toản')) {
        schoolName = 'Trường Tiểu học Tô Hiệu';
      } else if ((librarianName === 'Trần Nữ Thủy Hồng' || librarianName === 'Nguyễn Thị Ngọc Ánh') && (schoolName === 'Trường TH Trần Quốc Toản' || schoolName === 'Trường Tiểu học Trần Quốc Toản')) {
        schoolName = 'Trường Tiểu học Lê Đình Chinh';
      }

      return {
        schoolName,
        librarianName,
        librarianTitle: (parsed.librarianTitle || DEFAULT_LIBRARY_SETTINGS.librarianTitle || 'NVTV').trim(),
        welcomeMessage: (parsed.welcomeMessage || DEFAULT_LIBRARY_SETTINGS.welcomeMessage || '').trim(),
      };
    }
  } catch (e) {
    console.warn('Error reading library settings from localStorage:', e);
  }
  return { ...DEFAULT_LIBRARY_SETTINGS };
}

export function saveLibrarySettings(settings: Partial<SchoolLibrarySettings>): SchoolLibrarySettings {
  const current = getSavedLibrarySettings();
  const updated: SchoolLibrarySettings = {
    schoolName: (settings.schoolName !== undefined ? settings.schoolName : current.schoolName).trim() || DEFAULT_LIBRARY_SETTINGS.schoolName,
    librarianName: (settings.librarianName !== undefined ? settings.librarianName : current.librarianName).trim() || DEFAULT_LIBRARY_SETTINGS.librarianName,
    librarianTitle: (settings.librarianTitle !== undefined ? settings.librarianTitle : current.librarianTitle || 'NVTV').trim() || 'NVTV',
    welcomeMessage: (settings.welcomeMessage !== undefined ? settings.welcomeMessage : current.welcomeMessage || '').trim(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SETTINGS_CHANGE_EVENT, { detail: updated }));
    }
  } catch (e) {
    console.warn('Error saving library settings to localStorage:', e);
  }

  return updated;
}

export function resetLibrarySettings(): SchoolLibrarySettings {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SETTINGS_CHANGE_EVENT, { detail: DEFAULT_LIBRARY_SETTINGS }));
    }
  } catch (e) {
    console.warn('Error resetting library settings:', e);
  }
  return { ...DEFAULT_LIBRARY_SETTINGS };
}

export function subscribeLibrarySettings(callback: (settings: SchoolLibrarySettings) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handler = (event: Event) => {
    const customEv = event as CustomEvent<SchoolLibrarySettings>;
    if (customEv.detail) {
      callback(customEv.detail);
    } else {
      callback(getSavedLibrarySettings());
    }
  };

  window.addEventListener(SETTINGS_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener(SETTINGS_CHANGE_EVENT, handler);
  };
}

/**
 * Dynamically replaces default or previously configured school and librarian names
 * with the active school and librarian settings across generated article texts.
 */
export function syncArticleContentWithSettings(
  rawContent: string,
  targetSettings: SchoolLibrarySettings,
  originalSettings?: SchoolLibrarySettings
): string {
  if (!rawContent) return '';

  let updated = rawContent;

  const targetSchool = (targetSettings.schoolName || DEFAULT_LIBRARY_SETTINGS.schoolName).trim();
  const targetLibrarianName = (targetSettings.librarianName || DEFAULT_LIBRARY_SETTINGS.librarianName).trim();
  const targetLibrarianTitle = (targetSettings.librarianTitle || 'NVTV').trim();
  const targetTitleLower = targetLibrarianTitle.toLowerCase() === 'nvtv' ? 'cô' : targetLibrarianTitle.toLowerCase();

  // 1. School Name Replacements across all presets
  const allSchoolsToReplace = [
    'Trường Tiểu học Lê Đình Chinh',
    'Trường TH Lê Đình Chinh',
    'Trường Lê Đình Chinh',
    'Trường Tiểu học Tô Hiệu',
    'Trường TH Tô Hiệu',
    'Trường Tô Hiệu',
    'Trường Tiểu học Trần Quốc Toản',
    'Trường TH Trần Quốc Toản',
    'Trường Trần Quốc Toản',
    'Trường Tiểu học Lê Văn Tám',
    'Trường TH Lê Văn Tám',
    'Trường Lê Văn Tám',
    'Trường TH Nguyễn Viết Xuân',
    'Trường TH Nguyễn Bỉnh Khiêm',
    'Trường Nguyễn Bỉnh Khiêm',
    ...PRESET_SCHOOLS,
    ...(originalSettings?.schoolName ? [originalSettings.schoolName] : []),
  ];

  for (const sName of allSchoolsToReplace) {
    if (sName && sName.trim().toLowerCase() !== targetSchool.toLowerCase()) {
      const trimmed = sName.trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\      const escaped = trimmed.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');');
      // replace "Thư viện Trường ..."
      updated = updated.replace(new RegExp(`Thư\\s+viện\\s+${escaped}`, 'gi'), `Thư viện ${targetSchool}`);
      updated = updated.replace(new RegExp(escaped, 'gi'), targetSchool);
    }
  }

  // 2. Librarian Name Replacements across all presets
  const allLibrariansToReplace = [
    'Nguyễn Thị Ánh Hồng',
    'Ánh Hồng',
    'Trần Nữ Thủy Hồng',
    'Thủy Hồng',
    'Nguyễn Thị Ngọc Ánh',
    'Ngọc Ánh',
    'Lưu Thị Trang',
    'Thị Trang',
    'Phan Thị Nga',
    ...PRESET_LIBRARIANS,
    ...(originalSettings?.librarianName ? [originalSettings.librarianName] : []),
  ];

  for (const libName of allLibrariansToReplace) {
    if (libName && libName.trim().toLowerCase() !== targetLibrarianName.toLowerCase()) {
      const trimmed = libName.trim();
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\      const escaped = trimmed.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&');');
      
      // Upper case NVTV
      updated = updated.replace(new RegExp(`NVTV\\s*:\\s*${escaped}`, 'gi'), `${targetLibrarianTitle}: ${targetLibrarianName}`);
      updated = updated.replace(new RegExp(`NVTV\\s+${escaped}`, 'gi'), `${targetLibrarianTitle} ${targetLibrarianName}`);
      updated = updated.replace(new RegExp(`(cô|thầy)\\s+${escaped}`, 'gi'), `${targetTitleLower} ${targetLibrarianName}`);
      updated = updated.replace(new RegExp(escaped, 'gi'), targetLibrarianName);
    }
  }

  return updated;
}
