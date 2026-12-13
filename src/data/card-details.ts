interface ArtworkDetail {
  name: string
  x: number
  y: number
  explanation: string
}

interface CardDetail {
  upright: string
  reversed: string
  artwork: ArtworkDetail[]
}

export const cardDetails: Partial<Record<string, CardDetail>> = {
  'swords-02': {
    upright: 'You may be giving two options equal weight because a piece of information is missing. Name what would genuinely change your mind.',
    reversed: 'Waiting may be making the choice harder. Look for the point where gathering more information turns into putting the decision off.',
    artwork: [
      { name: 'The blindfold', x: 49, y: 37, explanation: 'The figure holds both swords steady while their eyes are covered. The blindfold invites you to ask which part of the situation is still out of view.' },
      { name: 'The crossed blades', x: 22, y: 26, explanation: 'The two blades pull in opposite directions. Their balance shows how two defensible choices can keep each other in place.' },
    ],
  },
  '18-the-moon': {
    upright: 'Something feels significant, and the picture is still incomplete. Give the feeling a name and check what you can learn from the situation itself.',
    reversed: 'Part of the uncertainty may be lifting. Look for what has become clearer and which assumption still needs checking.',
    artwork: [
      { name: 'The moon', x: 53, y: 22, explanation: 'Moonlight illuminates just enough to make out the landscape. That partial light evokes the way fears and impressions can fill in missing information.' },
      { name: 'The path', x: 61, y: 74, explanation: 'The path winds out of the water and between the towers. Only part of it is visible, yet the foreground offers somewhere to begin.' },
    ],
  },
  'pentacles-08': {
    upright: 'A small piece of work, repeated with attention and feedback, can show you how much you’re capable of learning.',
    reversed: 'Extra polishing may feel productive while the next challenge goes untouched. Pick a clear stopping point or put the work in front of someone.',
    artwork: [
      { name: 'The engraver', x: 49, y: 61, explanation: 'The worker gives attention to the piece in front of them. The finished pentacles beside the bench show how skill accumulates through ordinary repetitions.' },
      { name: 'The finished pentacles', x: 79, y: 31, explanation: 'The completed pieces make progress visible. Looking back at several attempts can tell you more than judging the current one in isolation.' },
    ],
  },
  '01-the-magician': {
    upright: 'You may already have enough tools to try a small version of the idea. Choose one skill or resource and put it to use.',
    reversed: 'There may be a gap between what’s being promised and what’s ready to deliver. Check which skills or resources are actually available.',
    artwork: [{ name: 'The tools on the table', x: 41, y: 60, explanation: 'A wand, cup, sword, and pentacle are within reach. The tools invite you to look at the resources already at hand before seeking more.' }],
  },
  '09-the-hermit': {
    upright: 'A little distance from other people’s opinions may help you hear your own. Look for the next thing you can see clearly.',
    reversed: 'Time alone may be turning into isolation. Think of someone whose perspective could sharpen your thinking while leaving the choice with you.',
    artwork: [{ name: 'The lantern', x: 16, y: 23, explanation: 'The lantern throws a small circle of light. It suggests that enough clarity for the next step can be useful even when the rest of the path is uncertain.' }],
  },
  '00-the-fool': {
    upright: 'There may be room to try something new on a small scale. Let the trial tell you something you can carry into the decision.',
    reversed: 'An opening is worth examining at its actual scale. A modest trial can help you distinguish a real risk from the discomfort of being new.',
    artwork: [{ name: 'The edge of the cliff', x: 67, y: 81, explanation: 'The cliff makes the cost of the next step visible. The little dog draws attention to the signals you might notice before you move.' }],
  },
  '07-the-chariot': {
    upright: 'Competing demands can pull you in different directions. Choose one immediate objective and use it to decide what deserves your effort.',
    reversed: 'Pushing harder may magnify an existing conflict. Check whether your commitments are still pointing toward the same goal.',
    artwork: [{ name: 'The two sphinxes', x: 52, y: 77, explanation: 'The sphinxes face different ways in front of the same chariot. The image asks how competing drives could serve a direction you have chosen.' }],
  },
  '17-the-star': {
    upright: 'Look for one specific reason to believe things can improve, then give it a small action you can repeat.',
    reversed: 'Discouragement may be telling you that something needs replenishing. Choose a source of support that feels available now.',
    artwork: [{ name: 'Water poured into the pool', x: 26, y: 76, explanation: 'One stream returns to the pool while another reaches the land. The two streams picture restoration as something you can receive and put back into your surroundings.' }],
  },
}
