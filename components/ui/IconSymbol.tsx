// Fallback for using MaterialIcons on Android and web.

import Entypo from '@expo/vector-icons/Entypo';
import { SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof Entypo>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',           // SF Symbol -> Material/Entypo
  'camera.fill': 'camera',
  'calendar': 'calendar',
  'person.fill': 'user',
  'gearshape.fill': 'cog',
  'bell.fill': 'notification',
  'map.fill': 'map',
  'checkmark.circle.fill': 'check',
  'xmark.circle.fill': 'cross',
  'clock.fill': 'clock',
  'phone': 'bell',
  'car.rear.road.lane': 'line-graph',
  'arrow.uturn.backward.circle.fill': 'switch',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <Entypo color={color} size={size} name={MAPPING[name]} style={style} />;
}
