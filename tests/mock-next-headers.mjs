const cookieMap = new Map();

export function __setTestCookie(name, value) {
  if (value === null || value === undefined) {
    cookieMap.delete(name);
  } else {
    cookieMap.set(name, value);
  }
}

export function __clearTestCookies() {
  cookieMap.clear();
}

export async function cookies() {
  return {
    get(name) {
      const val = cookieMap.get(name);
      return val !== undefined ? { name, value: val } : undefined;
    },
    set(name, value) {
      cookieMap.set(name, value);
    },
    delete(name) {
      cookieMap.delete(name);
    },
  };
}
