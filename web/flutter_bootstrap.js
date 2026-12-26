{{flutter_js}}
{{flutter_build_config}}
// The host page owns the DOM. Dart provides calculations without a full-screen view.
_flutter.loader.load({
  onEntrypointLoaded: async function (initializer) {
    const runner = await initializer.initializeEngine({multiViewEnabled: true});
    await runner.runApp();
  }
});
