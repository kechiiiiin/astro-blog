import { fetchAllBlogs, fetchAllDiaries } from '../../lib/content';

export async function GET() {
  const blogPosts = await fetchAllBlogs();
  const diaryPosts = await fetchAllDiaries();

  // emonicle は意図してサイト内検索に含めない（一覧と RSS からだけ読む場所）
  const searchData = await Promise.all([
    // Blog posts
    ...blogPosts.map(async (post) => {
      if (post.data.draft) {
        return null;
      }

      // microCMSのコンテンツはHTMLなので、HTMLタグを除去
      let cleanContent = post.body;
      if (post.source === 'microcms') {
        cleanContent = post.body.replace(/<[^>]*>/g, ' '); // HTMLタグを除去
      } else {
        cleanContent = post.body.replace(/!\[.*?\]\(.*?\)/g, '')
          .replace(/<img[^>]*>/g, '')
          .replace(/<(video|audio)[^>]*>.*?<\/(video|audio)>/gs, '')
          .replace(/\.(png|jpg|jpeg|gif|webp|svg|avif|mp4|webm|mp3|wav|ogg)/gi, '');
      }

      return {
        title: post.data.title,
        description: post.data.description,
        tags: post.data.tags,
        slug: post.slug,
        content: cleanContent,
        collection: 'blog',
        id: post.data.id,
        date: post.data.date,
      };
    }),

    // Diary posts
    ...diaryPosts.map(async (post) => {
      let cleanContent = post.body;
      if (post.source === 'microcms') {
        cleanContent = post.body.replace(/<[^>]*>/g, ' ');
      } else {
        cleanContent = post.body.replace(/!\[.*?\]\(.*?\)/g, '')
          .replace(/<img[^>]*>/g, '')
          .replace(/<(video|audio)[^>]*>.*?<\/(video|audio)>/gs, '')
          .replace(/\.(png|jpg|jpeg|gif|webp|svg|avif|mp4|webm|mp3|wav|ogg)/gi, '');
      }

      return {
        title: post.data.title,
        description: post.data.weather ? `天気: ${post.data.weather}` : '',
        tags: [],
        slug: post.slug,
        content: cleanContent,
        collection: 'diary',
        date: post.data.date,
      };
    }),
  ]);

  // filter out null values
  const filteredData = searchData.filter(Boolean);

  return new Response(JSON.stringify(filteredData), {
    headers: {
      'Content-Type': 'application/json'
    }
  });
}
