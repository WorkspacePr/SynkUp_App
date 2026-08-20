import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/src/components/ui/button";
import { logger } from "@/src/services/logger";
import { Text, View } from "@/src/tw";

type State = { failed: boolean };

export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error(error, { componentStack: info.componentStack ?? "unavailable" });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6">
        <Text accessibilityRole="header" className="text-center text-2xl font-bold text-secondary">SynkUp needs a restart</Text>
        <Text className="mb-7 mt-3 text-center text-base leading-6 text-slate-500">
          We captured this error. Restart this screen to continue.
        </Text>
        <Button label="Try again" className="w-full" onPress={() => this.setState({ failed: false })} />
      </View>
    );
  }
}
