import { Link as RouterLink } from "expo-router";
import React from "react";
import {
  Pressable as RNPressable,
  ScrollView as RNScrollView,
  Text as RNText,
  TextInput as RNTextInput,
  View as RNView,
} from "react-native";
import { useCssElement } from "react-native-css";

const cssElement = useCssElement as (
  component: React.ElementType,
  props: any,
  mapping: Record<string, string>,
) => React.ReactElement;

export const View = (props: React.ComponentProps<typeof RNView> & { className?: string }) =>
  cssElement(RNView, props, { className: "style" });

export const Text = (props: React.ComponentProps<typeof RNText> & { className?: string }) =>
  cssElement(RNText, props, { className: "style" });

export const Pressable = (props: React.ComponentProps<typeof RNPressable> & { className?: string }) =>
  cssElement(RNPressable, props, { className: "style" });

export const TextInput = React.forwardRef<
  RNTextInput,
  React.ComponentProps<typeof RNTextInput> & { className?: string }
>((props, ref) => cssElement(RNTextInput, { ...props, ref }, { className: "style" }));
TextInput.displayName = "TextInput";

export const ScrollView = React.forwardRef<
  React.ComponentRef<typeof RNScrollView>,
  React.ComponentProps<typeof RNScrollView> & {
    className?: string;
    contentContainerClassName?: string;
  }
>((props, ref) => cssElement(RNScrollView, { ...props, ref }, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
}));
ScrollView.displayName = "ScrollView";

export const Link = (props: React.ComponentProps<typeof RouterLink> & { className?: string }) =>
  cssElement(RouterLink, props, { className: "style" });
