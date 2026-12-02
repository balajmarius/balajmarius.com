---
title: Hacking the Casio F-91W
label: Hardware
createdAt: Nov 30, 2026
---

I came across an _F-91W_ with its own wallpaper in a Reddit thread about watches and immediately wanted to give mine one too.

<Artifact
  name="casio-watch-photo"
  title="Finished Casio F-91W"
  className="min-h-61 sm:min-h-82 md:min-h-86"
  aria-describedby="casio-watch-photo-caption"
/>

My first guess was that someone had changed the firmware, so I did a bit of digging and found out the wallpaper was a photo printed on transparency film and tucked behind the LCD.

## The print

Picking the photo took the most work, so I made a little cropper to get the framing right on a display that’s roughly `10×20mm`. I tried a portrait of Richard Feynman, Bliss (the default Windows XP wallpaper) and a photo of the Golden Gate Bridge.

I wanted to see how much colour I could keep before the digits got hard to read, so I asked my agent to make a test sheet with copies at `100%`, `90%` and a few other opacities. The photos were small enough to fit nine columns and 21 rows on one A4 sheet, even with gaps for cutting.

I needed to print on transparency film so light could pass through the photo, but I didn’t have the film or a printer at home. I took the file to my local print shop and got a whole sheet of tiny wallpapers for less than a dollar.

The bridge at `70%` was my favourite because the colours stayed warm and the digits were easy to read. If you want to see what that looks like with your own photo, you can try the same opacity in the cropper.

<Artifact
  id="casio-photo-cropper"
  name="casio-photo-cropper"
  title="Casio F-91W photo cropper"
  className="min-h-98 sm:min-h-104 md:min-h-110"
/>

## Opening the watch

I took out the four screws with a [small screwdriver](https://www.amazon.de/s?k=watch+precision+phillips+screwdriver) and lifted off the back. With the case open, I used a [pair of tweezers](https://www.amazon.de/s?k=precision+tweezers) to take the rubber gasket out of its groove, then slipped the tip of a [strap removal tool](https://www.amazon.de/s?k=watch+spring+bar+tool) into the gap beside the module to lift it out.

That little gasket is what keeps water out, so keep it somewhere safe and make sure it sits flat in its groove when you screw the back on.

The circuit board and LCD sit under a metal cover held in place by four clips. You can free them one at a time by slipping the tip of a small flathead screwdriver under each clip and twisting just enough to ease it outward past the plastic tab.

<Artifact
  id="casio-cover-clips"
  name="casio-cover-clips"
  title="Casio F-91W metal cover clip"
  className="min-h-57 md:min-h-27"
  caption="The clip catches under the plastic tab and flexes outward to release."
/>

Once the clips were free, I lifted off the cover and took out the board. With both out, you can see a thin strip of conductive rubber tucked into a slot behind the holder, where it connects the LCD to the board.

I pressed down on the little tab, lifted and slid the LCD out, then removed the paper behind it to make room for the print. When you look at the LCD from the front, the three small dots on the left help you remember which way it goes back in.

<figure id="casio-lcd-holder" className="space-y-2 text-center text-gray-500 text-xs">
  <Artifact
    name="casio-lcd-holder"
    title="Rear and front of the Casio F-91W LCD holder"
    className="min-h-138 sm:min-h-51 md:min-h-54"
    role="group"
    aria-describedby="casio-lcd-holder-caption"
  />
  <figcaption id="casio-lcd-holder-caption">
    Tap or pull down the rear tab, then tap or drag the LCD to slide it out.
  </figcaption>
</figure>

### Peeling the reflector

The silver reflector stuck to the back of the LCD had to come off for the photo to show through. It took a bit of fiddling with the tip of a craft knife to lift a corner far enough that I could grab it with tweezers and slowly peel the film away.

<Artifact
  name="casio-reflector-peel"
  title="Peeling the Casio F-91W LCD reflector"
  className="min-h-72 sm:min-h-77 md:min-h-51"
  aria-describedby="casio-reflector-peel-caption"
/>

I cut the little photo of the bridge out of the sheet and stuck aluminium tape to the back so it would reflect light back through the photo and keep the digits easy to read. I laid the print flat in the holder with the picture facing the LCD and the tape facing the back of the watch.

### Putting it back together

<p className="underline">I used those three dots to make sure the LCD went back in the same way it came out.</p>

With the print in place, I slid the top edge of the LCD into the holder, then pulled the tab aside from the back to ease the bottom edge in. Once the screen sat flat, the rubber strip went back into its slot, followed by the board and the metal cover, which clipped back on at all four points.

The module wouldn’t go back into the case on my first try because the buttons were in the way, so I pushed them outward to give it enough room to slide in. With the gasket back in its groove, I screwed the back on.

## The missing segments

When I checked the watch, parts of a few digits were missing, and I thought I’d damaged the LCD. I looked up what to do and found a suggestion to try an AC reset, something I didn’t even know you could do.

I took the back off again and left the battery in place. I held one tip of my metal tweezers against the contact inside the hole marked `AC` and the other against the upper-right clip on the battery holder for about two seconds. The missing segments came back, and the watch reset to its default time.

<figure id="casio-ac-reset" className="space-y-2 text-center text-gray-500 text-xs">
  <Artifact
    name="casio-ac-reset"
    title="Casio F-91W AC reset"
    className="min-h-62 sm:min-h-53 md:min-h-56"
    role="group"
    aria-describedby="casio-ac-reset-caption"
  />
  <figcaption id="casio-ac-reset-caption">
    Bridge the two contacts to reset the LCD.<br />
    Either end of the cable can go to either contact.<br />
    Tap or drag each cable end.
  </figcaption>
</figure>

## The finished watch

I modded my Casio for fun, and now I get to wear it with the Golden Gate behind the digits. It’s true that the photo sometimes makes it harder to read the time, but the watch looks as good as ever.

The Reddit post that started all this led, ironically, to another post. Putting this one together gave me a chance to experiment with the design of the page. I hid a few Easter eggs in there too. See if you can find them!
