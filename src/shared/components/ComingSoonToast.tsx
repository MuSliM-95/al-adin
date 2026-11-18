import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '../i18n';
import { COLORS } from '../styles/style';

const HIDE_AFTER_MS = 2000;

const ComingSoonContext = createContext<() => void>(() => {});

// Показывает плашку «Раздел скоро появится» внизу экрана на пару секунд.
export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setVisible(true);
    timer.current = setTimeout(() => setVisible(false), HIDE_AFTER_MS);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  return (
    <ComingSoonContext.Provider value={show}>
      {children}
      {visible && (
        <View
          pointerEvents="none"
          style={[styles.wrapper, { bottom: insets.bottom + 28 }]}
        >
          <View style={styles.toast} accessibilityLiveRegion="polite">
            <Text style={styles.text}>{t('common.comingSoon')}</Text>
          </View>
        </View>
      )}
    </ComingSoonContext.Provider>
  );
}

export function useComingSoon(): () => void {
  return useContext(ComingSoonContext);
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },

  toast: {
    backgroundColor: COLORS.backgroundDark,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },

  text: {
    fontSize: 14,
    color: COLORS.cream,
  },
});
