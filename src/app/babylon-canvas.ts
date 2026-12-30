import {
  Directive,
  ElementRef,
  effect,
  inject,
  input,
  type OnDestroy,
  type OnInit,
  signal,
} from '@angular/core';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { Scene } from '@babylonjs/core/scene';
import type { ColorPreset } from './sidebar/sidebar';

const initialCameraPosition = new Vector3(0, 5, -10);

const colorLookup: Record<ColorPreset, Color3> = {
  red: Color3.Red(),
  green: Color3.Green(),
  blue: Color3.Blue(),
};

/** Shows the 3D scene in a canvas. */
@Directive({
  selector: 'canvas[babylonCanvas]',
  exportAs: 'babylonCanvas',
})
export class BabylonCanvas implements OnInit, OnDestroy {
  private readonly canvas =
    inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;

  public readonly color = input.required<ColorPreset>();

  private readonly _fps = signal(0);
  public readonly fps = this._fps.asReadonly();

  private readonly engine = new Engine(this.canvas, true);
  private readonly scene = new Scene(this.engine);
  private readonly camera = new FreeCamera(
    'camera',
    initialCameraPosition.clone(),
    this.scene,
  );
  private readonly sphereMaterial = new StandardMaterial(
    'sphereMaterial',
    this.scene,
  );

  private readonly resizeObserver = new ResizeObserver(() => {
    this.engine.resize(true);
    this.scene.render();
  });
  private fpsInterval?: number;

  constructor() {
    effect(() => {
      this.sphereMaterial.diffuseColor = colorLookup[this.color()];
    });
  }

  ngOnInit(): void {
    this.camera.setTarget(Vector3.Zero());
    this.camera.attachControl(this.canvas, true);

    const light = new HemisphericLight(
      'light',
      new Vector3(0, 1, 0),
      this.scene,
    );
    light.intensity = 0.7;

    const sphere = CreateSphere(
      'sphere',
      { diameter: 2, segments: 32 },
      this.scene,
    );
    sphere.position.y = 1;
    sphere.material = this.sphereMaterial;

    CreateGround('ground', { width: 6, height: 6 }, this.scene);

    this.engine.runRenderLoop(() => this.scene.render());
    this.resizeObserver.observe(this.canvas);
    this.fpsInterval = window.setInterval(
      () => this._fps.set(Math.round(this.engine.getFps())),
      1000,
    );
  }

  ngOnDestroy(): void {
    window.clearInterval(this.fpsInterval);
    this.resizeObserver.disconnect();
    this.engine.dispose();
  }

  public resetCamera(): void {
    this.camera.position = initialCameraPosition.clone();
    this.camera.setTarget(Vector3.Zero());
  }
}
