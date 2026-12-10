import { router } from "expo-router";

export function BackButton() {
	if (router.canGoBack()) {
		router.back();
	} else {
		router.push('/');
	}
}