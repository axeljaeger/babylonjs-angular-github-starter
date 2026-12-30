import { Directive, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { BabylonCanvas } from './babylon-canvas';
import type { ColorPreset } from './sidebar/sidebar';

// jsdom has no WebGL, so the tests replace the directive that creates the engine
@Directive({
  selector: 'canvas[babylonCanvas]',
  exportAs: 'babylonCanvas',
  providers: [{ provide: BabylonCanvas, useExisting: BabylonCanvasStub }],
})
class BabylonCanvasStub {
  public readonly color = input.required<ColorPreset>();
  public readonly fps = signal(60);
  public readonly resetCamera = vi.fn();
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .overrideComponent(App, {
        remove: { imports: [BabylonCanvas] },
        add: { imports: [BabylonCanvasStub] },
      })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('summary')?.textContent).toContain(
      'Angular + BabylonJS',
    );
  });

  it('should reset the camera', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector('button')?.click();
    const canvas = fixture.debugElement.query((el) => el.name === 'canvas');
    expect(
      canvas.injector.get(BabylonCanvasStub).resetCamera,
    ).toHaveBeenCalledOnce();
  });
});
