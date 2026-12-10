// Маршруты экранов разделов. Разделы с другим id пока не показываем.
export const SECTION_ROUTES = {
	iman: '/iman',
	islam: '/islam',
	ihsan: '/ihsan',
} as const;

export type SectionId = keyof typeof SECTION_ROUTES;


