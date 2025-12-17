export default function ProjectCard({ project }) {
  return (
    <div className="col-md-4 mb-3">
      <div className="card">
        <img src={project.image} className="card-img-top" alt={project.name}/>
        <div className="card-body">
          <h5 className="card-title">{project.name}</h5>
          <p className="card-text">{project.description}</p>
          <a href={project.link} className="btn btn-primary" target="_blank">Ver proyecto</a>
        </div>
      </div>
    </div>
  );
}
