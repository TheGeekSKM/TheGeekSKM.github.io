---
title: Ghost House
section: shipped
order: 4
tier: deep-dive
deepDivePublic: true
category: unity
tags:
  - { label: Unity, kind: engine }
  - { label: Point and Click Narrative, kind: game }
hook: Navigate the labyrinth of grief as the departed family member in a narrative puzzle game where healing begins with every shattered piece.
teaser: As **Player Controls Programmer**, I built a **custom isometric navigation system** (keyboard, click-and-drag, and edge-panning camera) and the **ScriptableObject event and interaction architecture** that let designers wire up the house without scene references.
role: Player Controls Programmer
timeframe: Jan 2022 – May 2022
team: UT Dallas Game Production Lab
status: Shipped
stack: [Unity, C#, ScriptableObjects, Yarn Spinner]
links:
  - { label: Visit Github, href: 'https://github.com/metalac190/GhostHouse' }
cover: ./cover.png
coverAlt: Ghost House key art
credits:
  aiUse: No AI tools were used on this project.
  collaborators: [The UT Dallas Game Production Lab team]
  inspiredBy: ['Ryan Hipple, "Game Architecture with Scriptable Objects" (Unite Austin 2017)']
  builtWith: [Unity, Yarn Spinner]
---

<!-- MEDIA: /projects/ghost-house/preview.webm - [capture: 4s loop: isometric camera pan → click an interactable → dialogue box] -->

## Context & Goal

*Ghost House* was the first game I shipped in UT Dallas's Game Production Lab. You play a family member who has died, moving through the house as the living family grieves. It's a **45° isometric** point-and-click game, which created two problems for me as the **Player Controls Programmer**:

1. **Movement had to feel right in an isometric view**, where "up" on the keyboard is diagonal in the world.
2. **Dozens of interactables across many scenes** had to talk to dialogue, audio and story state, without programmers hand-wiring references in every scene.

## Isometric navigation, three ways

Players could navigate with **WASD**, by **clicking and dragging**, or by **pushing the mouse to the screen edge**. Each mode had to respect the rotated camera.

```csharp
#region Click and Drag Movement
if (!_interacting)
{
    if (_clickDragMovementEnabled && Input.GetMouseButton(0) && MouseAxis != Vector2.zero)
    {
        Vector3 desiredMove = new Vector3(-MouseAxis.x, 0, -MouseAxis.y);
        desiredMove *= _panningSpeed;
        desiredMove *= Time.deltaTime;
        // Rotate the drag into the isometric camera's yaw, then into local space
        desiredMove = Quaternion.Euler(new Vector3(0f, transform.eulerAngles.y, 0f)) * desiredMove;
        desiredMove = transform.InverseTransformDirection(desiredMove);
        transform.Translate(desiredMove, Space.Self);
    }
}
#endregion
```

The key is two lines: the screen-space drag is rotated by the camera's **yaw only** (`Quaternion.Euler(0, y, 0)`) and then converted into local space. That way a drag "up" the screen always moves diagonally along the isometric floor instead of pitching into it.

Keyboard and edge-panning used the same idea with the camera's `right`/`forward` vectors, plus an optional sprint modifier, so all three schemes could be enabled independently.

<!-- MEDIA: movement-modes.webm - Three ways to move the camera: WASD pan, click-and-drag, and edge-panning. [capture: 6s; label the active mode on screen] -->

## ScriptableObject events: architecture you can see in the Project window

I built the project's event and interaction layer on the pattern from **Ryan Hipple's Unite Austin 2017 talk, *"Game Architecture with Scriptable Objects."*** Credit where it's due: the core idea is his. My work was adapting it to a narrative game and building the designer-facing tooling around it.

Events and interactions live as **assets in the project**, not as objects in a scene. An object in the Living Room can raise an event that a listener in the Attic responds to, **without either scene being loaded together** and with no singletons or `FindObjectOfType` calls.

```csharp
[CreateAssetMenu(fileName = "NewInteractable", menuName = "Interactions/Interactable")]
public class Interactable : ScriptableObject
{
    // Public variables that designers can edit
    [Header("Interactable Name")]
    [SerializeField] private string _interactableName = "Default Name";
    [SerializeField, TextArea] private string _interactableDescription = "Default Description";

    [Header("Interactable Settings")]
    [SerializeField] private string _dialogueYarnNode = "";
    [SerializeField] private int _cost;
    [SerializeField] private bool _canInteractMultipleTimes = false;

    [Header("Other Settings")]
    [SerializeField] private SfxReference _sfxOnInteract = new SfxReference();
    [SerializeField, ReadOnly] public bool _interacted = false;

    public string InteractableInfo => _interactableName + ": " + _interactableDescription;
}
```

Designers create an interaction from the **Create** menu, point it at a **Yarn Spinner** dialogue node, set a cost and whether it's repeatable, and attach a sound, all in the Inspector. Dialogue lines got the same treatment with a `Dialogue` ScriptableObject that can **test itself in place** from an Inspector button.

<!-- MEDIA: so-inspector.png - An Interactable is just an asset: designers wire up the house from the Inspector, no scene references. [capture: 16:10 Inspector of an Interactable asset next to the Interactions folder] -->

## Outcome & Takeaways

- **Shipped** with the full UT Dallas production team ([source on GitHub](https://github.com/metalac190/GhostHouse)).
- **What I learned:** good architecture is mostly about *who can change what without asking you*. Moving events and interactions into assets let designers iterate on the story without a programmer in the loop. I've applied that lesson to every project since, most recently in the tool suite for [Thieving Cooks](/projects/thieving-cooks).
- **On attribution:** this project is where I learned to name the ideas I build on. The architecture came from a public talk, and the page says so.
