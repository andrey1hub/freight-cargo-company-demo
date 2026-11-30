import { TitlePipe } from './title.pipe';

describe('TitlePipe', () => {
  const pipe = new TitlePipe();

  it('returns the title from an option', () => {
    expect(pipe.transform({ id: '1', title: 'Option title' })).toBe('Option title');
  });

  it('returns an empty string when the value has no title', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform({})).toBe('');
  });

  it('returns an empty string when the title is not a string', () => {
    expect(pipe.transform({ title: 1 })).toBe('');
  });
});
