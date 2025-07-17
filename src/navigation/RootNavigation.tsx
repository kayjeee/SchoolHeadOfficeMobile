// navigation/RootNavigation.ts
import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamList } from '../types/Navigation';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function navigate<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName]
) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  }
}


export function navigateNested<RouteName extends keyof RootStackParamList>(
  root: RouteName,
  nested: {
    screen: keyof RootStackParamList[RouteName] extends { screen: infer S } ? S : never;
    params?: any;
  }
) {
  if (navigationRef.isReady()) {
    navigationRef.navigate(root, nested);
  }
}