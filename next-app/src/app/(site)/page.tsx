import { 
  dehydrate, 
  HydrationBoundary, 
  QueryClient 
} from '@tanstack/react-query';
import { serverDataService as DataService } from '../../services/serverDataService';
import HomeClient from '../../components/pages/HomeClient';
import prisma from '../../lib/prisma';
import fallbackCreativeLabItems from '../../data/creativeLabData.json';

export const revalidate = 3600;

export default async function Home() {
  const queryClient = new QueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ['settings'],
      queryFn: () => DataService.getSettings(),
    }),
    queryClient.prefetchQuery({
      queryKey: ['profile'],
      queryFn: () => DataService.getProfile(),
    }),
    queryClient.prefetchQuery({
      queryKey: ['about'],
      queryFn: () => DataService.getAbout(),
    }),
    queryClient.prefetchQuery({
      queryKey: ['projects'],
      queryFn: () => DataService.getProjects(),
    }),
    queryClient.prefetchQuery({
      queryKey: ['skills'],
      queryFn: () => DataService.getSkills(),
    })
  ]);

  const settings = await DataService.getSettings();
  
  let creativeLabItems: any[] = [];
  try {
    creativeLabItems = await prisma.creativeLabItem.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 4
    });
    if (!creativeLabItems || creativeLabItems.length === 0) {
      creativeLabItems = (fallbackCreativeLabItems as any[]).slice(0, 4);
    }
  } catch (error) {
    console.error("Failed to fetch creative lab items, using fallback:", error);
    creativeLabItems = (fallbackCreativeLabItems as any[]).slice(0, 4);
  }


  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeClient settings={settings} creativeLabItems={creativeLabItems} />
    </HydrationBoundary>
  );
}
