/* NordTool browser bridge for LakeSnes. */
#include <stdint.h>
#include <stdbool.h>
#include <stdlib.h>
#include <stddef.h>
#include "snes.h"
#include "input.h"

static Snes *engine;
static bool multitap;
static uint8_t frame[512u * 480u * 4u];
static int16_t samples[2u * 1024u];

int nord_quiet_printf(const char *format, ...) { (void)format; return 0; }
void nord_close(void) {
  if (engine) snes_free(engine);
  engine = NULL;
  multitap = false;
}
int nord_load(const uint8_t *data, int size) {
  if (!data || size < 32768 || size > 8389120) return 0;
  nord_close();
  engine = snes_init();
  if (snes_loadRom(engine, data, size)) return 1;
  nord_close();
  return 0;
}
void nord_tick(void) { if (engine) snes_runFrame(engine); }
/* Physical port 1 remains a standard pad; port 2 can host up to four pads. */
void nord_multitap(int enabled) {
  if (!engine) return;
  multitap = enabled != 0;
  input_setMultitap(engine->input2, multitap);
}
void nord_button(int pos, int pressed) {
  if (!engine || pos < 0 || pos >= (multitap ? 60 : 24)) return;
  const int pad = pos / 12;
  const int button = pos % 12;
  if (pad > 0 && multitap) {
    input_setMultitapButton(engine->input2, pad - 1, button, pressed != 0);
  } else {
    snes_setButtonState(engine, pad + 1, button, pressed != 0);
  }
}
uint8_t *nord_frame(void) {
  if (!engine) return NULL;
  snes_setPixels(engine, frame);
  for (size_t i = 0; i < sizeof frame; i += 4) {
    uint8_t b = frame[i];
    frame[i] = frame[i+2]; frame[i+2] = b; frame[i+3] = 255;
  }
  return frame;
}
int nord_pal(void) { return engine && engine->palTiming; }
int nord_battery_size(void) { return engine && engine->cart->hasBattery ? engine->cart->ramSize : 0; }
uint8_t *nord_battery(void) { return nord_battery_size() ? engine->cart->ram : NULL; }
int16_t *nord_samples(int n) {
  if (!engine || n <= 0 || n > 1024) return NULL;
  snes_setSamples(engine, samples, n);
  return samples;
}

/* A serialização nativa contém a máquina, nunca a ROM nem ponteiros WASM. */
int nord_state_size(void) { return engine ? snes_saveState(engine, NULL) : 0; }
int nord_state_save(uint8_t *data, int size) {
  if (!engine || !data || size <= 0 || size != nord_state_size()) return 0;
  return snes_saveState(engine, data) == size;
}
int nord_state_load(uint8_t *data, int size) {
  if (!engine || !data || size < 64 || size != nord_state_size()) return 0;
  return snes_loadState(engine, data, size);
}
