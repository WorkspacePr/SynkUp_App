import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  findNodeHandle,
  type ScrollView as NativeScrollView,
  type TextInput as NativeTextInput,
} from "react-native";
import { ScrollView } from "@/src/tw";

type ScrollProps = React.ComponentProps<typeof ScrollView>;

const KeyboardScrollContext = createContext<
  ((input: NativeTextInput | null) => void) | null
>(null);

export function KeyboardAwareScrollView({
  children,
  ...props
}: PropsWithChildren<ScrollProps>) {
  const scrollRef = useRef<NativeScrollView>(null);

  const revealInput = useCallback((input: NativeTextInput | null) => {
    if (!input) return;

    const inputHandle = findNodeHandle(input);
    if (!inputHandle) return;

    const delay = process.env.EXPO_OS === "ios" ? 80 : 180;
    setTimeout(() => {
      scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(
        inputHandle,
        28,
        true,
      );
    }, delay);
  }, []);

  const contextValue = useMemo(() => revealInput, [revealInput]);

  return (
    <KeyboardScrollContext.Provider value={contextValue}>
      <ScrollView
        ref={scrollRef}
        automaticallyAdjustKeyboardInsets
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode={
          process.env.EXPO_OS === "ios" ? "interactive" : "on-drag"
        }
        keyboardShouldPersistTaps="handled"
        {...props}
      >
        {children}
      </ScrollView>
    </KeyboardScrollContext.Provider>
  );
}

export { KeyboardScrollContext };
