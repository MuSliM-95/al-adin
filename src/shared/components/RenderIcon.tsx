// import { router } from "expo-router";
// import { Pressable, Text, View } from "react-native";
// import { SECTION_ROUTES } from "../constants/constants";
// import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
// import { INTRO_COLORS as COLORS } from '@/shared/styles/style';

// interface IProps {
// 	id: string;
// 	styles: any;
// 	section: any;
// }

// export default function RenderIcon({ id, styles, section }: IProps) {
// 	return (
// 		<Pressable
// 			key={id}
// 			onPress={() => router.push(SECTION_ROUTES[id])}
// 			style={({ pressed }) => [
// 				styles.sectionCard,
// 				pressed && styles.pressed,
// 			]}
// 		>
// 			<View style={styles.sectionIcon}>
// 				<MaterialCommunityIcons
// 					name={SECTION_ICONS[id]}
// 					size={29}
// 					color={COLORS.green}
// 				/>
// 			</View>

// 			<Text style={styles.sectionTitle}>
// 				{section.title}
// 			</Text>

// 			<Ionicons
// 				name="chevron-forward"
// 				size={19}
// 				color="#A9843E"
// 			/>
// 		</Pressable>
// 	);
// }