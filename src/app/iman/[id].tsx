import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import ImanPillarPage from '@/features/iman/components/ImanPillarPage';
import { useContent } from '@/shared/api/useContent';
import ContentState from '@/shared/components/ContentState';
import { useT } from '@/shared/i18n';
import { COLORS } from '@/shared/styles/style';

// Адрес вида /iman/allah. Маршрут только читает id и подключает компонент.
export default function ImanPillarScreen() {
  const t = useT();
  const params = useLocalSearchParams<{ id: string | string[] }>();

  // id может прийти массивом, если в адресе несколько сегментов с этим именем.
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const { data, loading, error, reload } = useContent(
    async (api, lang) => {
      const [pillar, pillars, article, videos] = await Promise.all([
        api.getSection(id ?? '', lang),
        api.getSections('iman', lang),
        api.getArticle(id ?? '', lang),
        api.getVideos(id ?? '', lang),
      ]);
      
      return { pillar, pillars, article, videos };
    },
    [id]
  );

  if (!data) {
    return (
      <View style={styles.center}>
        <ContentState
          loading={loading}
          error={error}
          onRetry={reload}
          color={COLORS.cream}
        />
      </View>
    );
  }

  const { pillar, pillars, article, videos } = data;

  // Неизвестный id, например /iman/unknown: показываем сообщение, а не падаем.
  if (!pillar || pillar.parentId !== 'iman') {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: t('pillar.notFoundTitle') }} />
        <Text style={styles.notFound}>{t('pillar.notFound')}</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: pillar.title }} />
      <ImanPillarPage
        pillar={pillar}
        pillars={pillars}
        paragraphs={article?.body ?? []}
        videoUrl={videos[0]?.url ?? null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },

  notFound: {
    fontSize: 18,
    color: COLORS.cream,
  },
});
