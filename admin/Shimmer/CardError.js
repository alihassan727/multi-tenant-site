// One quiet error inside a card. The other cards keep their data.
export default function CardError({ title = 'Could not load this data.' }) {
  return (
    <p className="card-error" role="status">
      {title} Refresh the page to try again.
    </p>
  )
}
